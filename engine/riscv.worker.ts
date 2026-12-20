// RARS owns the assembler, decoder, CPU and syscall semantics. Each assembly
// gets a fresh worker because the TeaVM runtime shares one register file.
import {
  RISCV,
  RISCV_REGISTERS,
  makeRiscVFromFiles,
  StopReason,
  bigintToHighLow,
  type JsRiscV,
} from "@specy/risc-v";
import {
  regionFor,
  type Program,
  type Instruction,
  type Diagnostic,
} from "./types";
import type { Limits, Status, WorkerMessage, Response } from "./protocol";
type Registers = Record<string, bigint>;
const send = (data: Response<Registers>) => postMessage(data);
const encoder = new TextEncoder();
let cpu: JsRiscV,
  program: Program,
  index: Map<number, Instruction>,
  status: Status = "Idle";
let last: Instruction | undefined,
  previous: Registers | undefined,
  count = 0,
  exit: number | undefined;
const history: number[] = [],
  output: Uint8Array[] = [];
let written = 0,
  windowAddress = 0x10010000,
  diagnostics: Diagnostic[] = [];
let breaks = new Set<number>(),
  until: number | undefined,
  returnSP: bigint | undefined,
  skip = false,
  single = false;
let limits: Limits,
  started = 0,
  paint = 0,
  next = 0,
  timer: ReturnType<typeof setTimeout>;
let resume: ((value: string) => void) | undefined;
function registers() {
  const values = cpu.getRegistersValuesLong();
  const regs: Registers = { PC: BigInt(cpu.programCounter) };
  RISCV_REGISTERS.forEach((name, i) => {
    regs[name.toUpperCase()] = BigInt.asUintN(64, BigInt(values[i]!));
  });
  return regs;
}
function read(address: number, n: number) {
  return Uint8Array.from(cpu.readMemoryBytes(address, n));
}
function publish(initial = false) {
  const regs = registers();
  const r = regionFor(program.regions, windowAddress)!;
  const stack = program.regions[2]!;
  const stackBase = Math.min(
    stack.start + stack.mapped - 256,
    Math.max(stack.start, Number(regs.SP) - 64),
  );
  send({
    program: initial ? program : undefined,
    snapshot: {
      status,
      regs,
      previous,
      last,
      count,
      history,
      exit,
      diagnostics,
      output,
      stackBase,
      stack: read(stackBase, 256),
      address: windowAddress,
      memory: read(
        windowAddress,
        Math.min(1024, r.start + r.mapped - windowAddress),
      ),
    },
  });
  output.length = 0;
  paint = performance.now();
}
function write(bytes: Uint8Array) {
  written += bytes.length;
  if (written > 1048576) throw Error("Output limit reached (1 MiB).");
  output.push(bytes);
}
function input() {
  return new Promise<string>((resolve) => {
    resume = resolve;
    status = "Waiting";
    publish();
  });
}
function assemble(source: string) {
  if (source.length > 131072) throw Error("Source exceeds 128 KiB.");
  RISCV.setIs64Bit(true);
  cpu = makeRiscVFromFiles({ "main.s": source }, "main.s");
  cpu.registerHandler("printString", (text) => write(encoder.encode(text)));
  for (const fd of ["stdOut", "stdErr"] as const)
    cpu.registerHandler(fd, (bytes) => write(Uint8Array.from(bytes)));
  let buffered = new Uint8Array();
  cpu.registerHandler("stdIn", async (n) => {
    if (n <= 0) return [0, []];
    if (!buffered.length) buffered = encoder.encode(await input());
    const bytes = buffered.slice(0, n);
    buffered = buffered.slice(n);
    return [bytes.length, Array.from(bytes)];
  });
  for (const service of [
    "readString",
    "readInt",
    "readChar",
    "readFloat",
    "readDouble",
  ] as const)
    cpu.registerHandler(service, async () =>
      (await input()).replace(/\r?\n$/, ""),
    );
  cpu.registerHandler("time", () => Date.now());
  cpu.registerHandler("openFile", () => -1);
  const result = cpu.assemble();
  diagnostics = result.errors.map((d) => ({
    line: d.sourceLine || undefined,
    message: (d.isWarning ? "warning: " : "") + d.message,
  }));
  if (result.hasErrors) return send({ errors: diagnostics });
  cpu.initialize(true);
  cpu.setUndoEnabled(false);
  const statements = cpu.getCompiledStatements();
  if (!statements.length) throw Error("No instructions in the text section.");
  const start = statements[0]!.address,
    size = statements.at(-1)!.address + 4 - start;
  if (size <= 0 || size > 1048576) throw Error("Text section exceeds 1 MiB.");
  const bytes = new Uint8Array(size),
    view = new DataView(bytes.buffer);
  const instructions = statements.map((s) => {
    const offset = s.address - start;
    view.setUint32(offset, s.binaryStatement, true);
    const [mnemonic, ...args] = s.assemblyStatement.trim().split(/\s+/);
    return {
      address: s.address,
      line: s.sourceLine || undefined,
      bytes: bytes.slice(offset, offset + 4),
      mnemonic: mnemonic!,
      operands: args.join(" ").replace(/,\s*/g, ", "),
    };
  });
  const symbols = Object.fromEntries(
    cpu.getSymbolNames().map((name) => [name, cpu.getAddressOfLabel(name)]),
  );
  const regions = [
    { name: ".text", start, size, mapped: Math.ceil(size / 16) * 16 },
    { name: ".data", start: 0x10010000, size: 0x30000, mapped: 0x30000 },
    { name: "Stack", start: 0x7ffef100, size: 65536, mapped: 65536 },
  ];
  program = {
    entry: cpu.programCounter,
    instructions,
    bytes,
    regions,
    symbols,
    warnings: diagnostics,
  };
  index = new Map(instructions.map((i) => [i.address, i]));
  status = "Ready";
  publish(true);
}
function fault(error: unknown) {
  const e = error as { message?: string; line?: number };
  const message = e?.message || String(error);
  if (!program) return send({ errors: [{ message, line: e?.line }] });
  status = "Error";
  diagnostics = [
    { message, line: e?.line ?? index.get(cpu.programCounter)?.line },
  ];
  publish();
}
async function batch() {
  const begin = performance.now();
  while (status === "Running") {
    const now = performance.now(),
      ip = cpu.programCounter;
    if (!skip && breaks.has(ip)) {
      status = "Breakpoint";
      break;
    }
    if (
      ip === until &&
      (returnSP === undefined || returnSP === registers().SP)
    ) {
      status = "Paused";
      break;
    }
    if (count >= limits.maxSteps) throw Error("Instruction limit reached.");
    if (now - started >= limits.maxTime) throw Error("Time limit reached.");
    if (now < next || now - begin >= 9) break;
    skip = false;
    const i = index.get(ip);
    if (!i) throw Error("No instruction at the program counter.");
    previous = registers();
    const reason = await cpu.step();
    count++;
    last = i;
    history.push(ip);
    if (history.length > 100) history.shift();
    if (cpu.terminated) {
      status = "Exited";
      if (reason === StopReason.NORMAL_TERMINATION) exit = cpu.exitCode;
    } else if (single) status = "Paused";
    if (limits.speed) next += 1000 / limits.speed;
  }
  if (status !== "Running" || performance.now() - paint >= 40) publish();
  if (status === "Running")
    timer = setTimeout(
      () => batch().catch(fault),
      Math.max(0, Math.min(50, next - performance.now())),
    );
}
function receive(m: WorkerMessage) {
  switch (m.type) {
    case "assemble":
      return assemble(m.source);
    case "input":
      if (!resume) return;
      status = "Running";
      started = next = performance.now();
      resume(m.eof ? "" : m.value);
      resume = undefined;
      publish();
      return;
    case "pause":
      if (status === "Running") {
        clearTimeout(timer);
        status = "Paused";
        publish();
      }
      return;
    case "breaks":
      breaks = new Set(m.breaks);
      return;
    case "speed":
      limits.speed = m.speed;
      next = performance.now() + 1000 / (m.speed || 1);
      return;
    case "run":
    case "step":
    case "over": {
      if (status === "Running" || status === "Waiting") return;
      limits = {
        speed: m.limits.speed,
        maxSteps: Math.max(1, Math.min(10000000, m.limits.maxSteps || 100000)),
        maxTime: Math.max(100, Math.min(600000, m.limits.maxTime || 30000)),
      };
      breaks = new Set(m.breaks);
      const i = index.get(cpu.programCounter);
      const call =
        m.type === "over" &&
        i &&
        ["jal", "jalr"].includes(i.mnemonic) &&
        /^x1,/.test(i.operands);
      until = call ? cpu.programCounter + 4 : m.until;
      // The single-register long API returns a TeaVM wrapper. Compare exact values from the bulk API.
      returnSP = call ? registers().SP : undefined;
      single = m.type !== "run" && !call;
      skip = status === "Breakpoint" || m.type !== "run";
      status = "Running";
      started = next = performance.now();
      publish();
      return batch().catch(fault);
    }
    case "rv-register": {
      const name = RISCV_REGISTERS[m.index];
      if (name && m.index > 0 && status !== "Running" && status !== "Waiting") {
        cpu.setRegisterValue(name, ...bigintToHighLow(m.value));
        publish();
      }
      return;
    }
    case "memory": {
      const r = regionFor(program.regions, m.address);
      if (!r) return;
      if (m.value === undefined) windowAddress = m.address;
      else if (
        r.name !== ".text" &&
        status !== "Running" &&
        status !== "Waiting"
      )
        cpu.setMemoryBytes(m.address, [m.value]);
      publish();
      return;
    }
    case "search":
      for (const r of program.regions) {
        const bytes = read(r.start, r.mapped);
        const offset = bytes.findIndex(
          (v, j) =>
            v === m.bytes[0] && m.bytes.every((b, k) => b === bytes[j + k]),
        );
        if (offset >= 0) return send({ found: r.start + offset });
      }
      return send({ notice: "No matching bytes" });
  }
}
self.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
  try {
    receive(data);
  } catch (error) {
    fault(error);
  }
};
