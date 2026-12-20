import { armEmulator, assembleArm } from "./arm";
import { armNames, type ArmMode } from "./armRegisters";
import { assembler } from "./assembler";
import { emulator, registers } from "./emulator";
import { disassembler } from "./disassembler";
import { load, type Unicorn, type Capstone } from "./native";
import {
  base,
  stackTop,
  regionFor,
  type Program,
  type Emulator,
  type Instruction,
  type Diagnostic,
} from "./types";
import type { Status, Response, WorkerMessage, Limits } from "./protocol";

import { LinuxIO } from "./syscalls";
let io = new LinuxIO();
const send = (data: Response<Record<string, bigint>>) => postMessage(data);
let program: Program, cpu: Emulator<string>, uc: Unicorn;
let arm: ArmMode | undefined,
  pc = "RIP",
  sp = "RSP";
function snapshotRegisters(): Record<string, bigint> {
  return arm
    ? Object.fromEntries(armNames(arm).map((n) => [n, cpu.read(n)]))
    : registers(cpu);
}
let status: Status = "Idle",
  count = 0,
  exit: number | undefined;
let index: Map<number, Instruction>,
  previous: Record<string, bigint> | undefined,
  last: Instruction | undefined;
let diagnostics: Diagnostic[] = [],
  history: number[] = [],
  output: Uint8Array[] = [];
let timer: ReturnType<typeof setTimeout>,
  limits: Limits,
  started = 0,
  next = 0,
  paint = 0,
  publishedCount = 0;
let breaks = new Set<number>(),
  target: number | undefined,
  returnStack: bigint | undefined,
  single = false,
  skip = false,
  address = base;

function publish(initial = false) {
  const regs = snapshotRegisters();
  const stackBase = Math.max(
    stackTop - 65536,
    Math.min(stackTop - 256, Number(regs[sp]) - 64),
  );
  const region = regionFor(program.regions, address);
  const memory = region
    ? cpu.memory(
        address,
        Math.min(1024, region.start + region.mapped - address),
      )
    : new Uint8Array();
  send({
    program: initial ? program : undefined,
    snapshot: {
      regs,
      previous,
      last,
      status,
      count,
      exit,
      diagnostics,
      history,
      output,
      stack: cpu.memory(stackBase, 256),
      stackBase,
      memory,
      address,
    },
  });
  output = [];
  paint = performance.now();
  publishedCount = count;
}
function reset() {
  clearTimeout(timer);
  cpu?.close();
  cpu = arm ? armEmulator(uc, program, arm) : emulator(uc, program);
  index = new Map(program.instructions.map((i) => [i.address, i]));
  diagnostics = program.warnings;
  count = 0;
  exit = previous = last = undefined;
  history = [];
  io = new LinuxIO();
  output = [];
  breaks.clear();
  address = base;
  status = "Ready";
  publish(true);
}
function current() {
  return index.get(Number(cpu.read(pc)));
}
function execute(i: Instruction) {
  previous = snapshotRegisters();
  if (arm ? i.mnemonic === "svc" : i.mnemonic === "syscall") {
    const result = io.invoke(cpu, program, output, i.bytes.length, arm);
    if (result.waiting) {
      status = "Waiting";
      return;
    }
    if (result.exit !== undefined) {
      status = "Exited";
      exit = result.exit;
    }
  } else {
    cpu.step();
    // Unicorn's count hook can stop between iterations of a REP string instruction.
    if (/^rep\w*\s/.test(i.mnemonic)) {
      let iterations = 1;
      while (cpu.read(pc) === BigInt(i.address)) {
        if (
          ++iterations > 65537 ||
          performance.now() - started > limits.maxTime
        )
          throw Error("Repeated string operation exceeded its safety limit.");
        cpu.step();
      }
    }
  }
  last = i;
  count++;
  history.push(i.address);
  if (history.length > 100) history.shift();
}
function explain(error: unknown) {
  const text = String(error),
    op = current()?.mnemonic;
  if (op === "div" || op === "idiv")
    return "Division fault. Check for a zero divisor or a quotient too large for the destination.";
  if (
    (op === "push" || op === "call") &&
    cpu.read(sp) <= BigInt(stackTop - 65536)
  )
    return "Stack overflow. The stack has a 64 KiB limit.";
  if (/INSN_INVALID|invalid instruction/i.test(text))
    return "Illegal or unsupported instruction at " + pc + ".";
  if (/UNMAPPED|PROT/.test(text))
    return (
      "Invalid memory access. Check the pointer and region permissions. " +
      text.split("\n").at(-1)
    );
  return text;
}
function batch() {
  const begin = performance.now();
  try {
    while (status === "Running") {
      const now = performance.now();
      const ip = Number(cpu.read(pc));
      if (ip === base + program.regions[0]!.size) {
        status = "Exited";
        break;
      }
      if (!skip && breaks.has(ip)) {
        status = "Breakpoint";
        break;
      }
      if (
        target === ip &&
        (returnStack === undefined || returnStack === cpu.read(sp))
      ) {
        status = "Paused";
        break;
      }
      if (count >= limits.maxSteps)
        throw Error(
          "Instruction limit reached. Check loop conditions or raise the limit.",
        );
      if (now - started >= limits.maxTime)
        throw Error("Time limit reached. Check for an infinite loop.");
      if (now < next || now - begin >= 9) break;
      const i = current();
      if (!i || i.mnemonic === "db")
        throw Error("Invalid instruction or jump outside decoded text.");
      skip = false;
      execute(i);
      if (single && status === "Running") {
        status =
          cpu.read(pc) === BigInt(base + program.regions[0]!.size)
            ? "Exited"
            : "Paused";
        break;
      }
      if (limits.speed) next += 1000 / limits.speed;
    }
  } catch (e) {
    status = "Error";
    diagnostics = [{ message: explain(e), line: current()?.line }];
  }
  // Keep each slow step visible without repainting unchanged state between ticks.
  if (
    status !== "Running" ||
    (count !== publishedCount &&
      ((limits.speed > 0 && limits.speed <= 10) ||
        performance.now() - paint >= 40))
  )
    publish();
  if (status === "Running")
    timer = setTimeout(
      batch,
      Math.max(0, Math.min(50, next - performance.now())),
    );
}
async function receive(m: WorkerMessage) {
  switch (m.type) {
    case "assemble": {
      arm = m.arm;
      pc = arm ? "PC" : "RIP";
      sp = arm ? "SP" : "RSP";
      const [u, cs] = await Promise.all([
        load<Unicorn>(
          arm === "arm64" ? "unicorn_aarch64" : arm ? "unicorn_arm" : "unicorn",
        ),
        load<Capstone>("capstone"),
      ]);
      uc = u;
      program = arm
        ? await assembleArm(m.source, arm, cs)
        : await assembler(disassembler(cs)).assemble(m.source);
      reset();
      break;
    }
    case "reset":
      reset();
      break;
    case "input":
      if (status === "Waiting") {
        io.input(m.value, m.eof);
        skip = true;
        started = next = performance.now();
        status = "Running";
        batch();
      }
      break;
    case "speed":
      if (status === "Running" || status === "Waiting") {
        limits.speed = m.speed;
        if (status === "Running") {
          clearTimeout(timer);
          next = performance.now() + (m.speed ? 1000 / m.speed : 0);
          batch();
        }
      }
      break;
    case "pause":
      if (status === "Running") {
        clearTimeout(timer);
        status = "Paused";
        publish();
      }
      break;
    case "breaks":
      breaks = new Set(m.breaks);
      break;
    case "run":
    case "step":
    case "over": {
      if (status === "Running") return;
      const i = current();
      limits = {
        ...m.limits,
        maxTime: Math.min(
          600000,
          Math.max(100, Number(m.limits.maxTime) || 30000),
        ),
        maxSteps: Math.min(
          10000000,
          Math.max(1, Math.trunc(m.limits.maxSteps) || 100000),
        ),
      };
      breaks = new Set(m.breaks);
      target = m.type === "run" ? m.until : undefined;
      returnStack = undefined;
      if (
        m.type === "over" &&
        i &&
        (arm
          ? ["bl", "blr", "blx"].includes(i.mnemonic)
          : i.mnemonic === "call")
      ) {
        target = i.address + i.bytes.length;
        returnStack = cpu.read(sp);
      }
      single = m.type !== "run" && !target;
      skip = status === "Breakpoint" || m.type !== "run";
      started = next = performance.now();
      status = "Running";
      publish();
      batch();
      break;
    }
    case "arm-register":
      if (!arm || !armNames(arm).includes(m.name)) break;
      if (status !== "Running") {
        cpu.write(m.name, m.value);
        publish();
      }
      break;
    case "register":
      if (status !== "Running") {
        cpu.write(m.name, m.value);
        publish();
      }
      break;
    case "search": {
      for (const r of program.regions) {
        const bytes = cpu.memory(r.start, r.mapped);
        const i = bytes.findIndex(
          (b, index) =>
            b === m.bytes[0] && m.bytes.every((v, j) => v === bytes[index + j]),
        );
        if (i >= 0) {
          send({ found: r.start + i });
          return;
        }
      }
      send({ notice: "No matching bytes in mapped memory." });
      break;
    }
    case "memory": {
      const r = regionFor(program.regions, m.address);
      if (!r) {
        send({ notice: "Unmapped address" });
        break;
      }
      if (m.value !== undefined) {
        if (status === "Running" || r.name === ".text")
          throw Error("Pause and select writable memory.");
        cpu.patch(m.address, new Uint8Array([m.value]));
      } else address = m.address;
      publish();
      break;
    }
  }
}
onmessage = ({ data }: MessageEvent<WorkerMessage>) =>
  receive(data).catch((e) =>
    send({
      errors: e.diagnostics?.length ? e.diagnostics : [{ message: String(e) }],
    }),
  );
