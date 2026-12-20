import { base, stackTop, page, type Emulator, type Program } from "./types";
import { load, type Unicorn, type Capstone } from "./native";
import { type ArmMode, armNames } from "./armRegisters";
interface Keystone {
  ARCH_ARM: number;
  ARCH_ARM64: number;
  MODE_ARM: number;
  MODE_LITTLE_ENDIAN: number;
  Keystone: new (
    arch: number,
    mode: number,
  ) => {
    asm(
      text: string,
      base: number,
    ): { failed: boolean; count: number; mc: Uint8Array };
    close(): void;
  };
}
function error(line: number | undefined, message: string): never {
  throw Object.assign(new Error(message), { diagnostics: [{ line, message }] });
}
// Keystone encodes the complete unit. Only map one-statement-per-line A32
// and A64 text here, leaving operand parsing and label fixups to Keystone.
export async function assembleArm(
  source: string,
  mode: ArmMode,
  cs: Capstone,
): Promise<Program> {
  if (source.length > 131072) error(undefined, "Source exceeds 128 KiB.");
  const wide = mode === "arm64",
    ks = await load<Keystone>("keystone");
  const lines: number[] = [],
    unit: string[] = [],
    symbols: Record<string, number> = Object.create(null);
  let data = false;
  for (const [offset, raw] of source.split(/\r?\n/).entries()) {
    const line = offset + 1;
    let statement = raw
      .replace(/"(?:\\.|[^"\\])*"|(?:\/\/|@|;).*$/g, (part) =>
        part.startsWith('"') ? part : "",
      )
      .trim();
    if (!statement) continue;
    if (
      /^\.(?:text|global\s+[\w.$]+|globl\s+[\w.$]+|syntax\s+unified)$/i.test(
        statement,
      ) ||
      (!wide && statement === ".arm")
    )
      continue;
    const label = statement.match(/^([\w.$]+):/);
    if (label) {
      if (!data) symbols[label[1]!] = base + lines.length * 4;
      statement = statement.slice(label[0].length).trim();
      unit.push(label[0]);
    }
    if (!statement) continue;
    if (statement.startsWith(".")) {
      if (!/^\.(?:ascii|asciz|byte|word|short|long)\s/i.test(statement))
        error(
          line,
          "Use instructions followed by inline .ascii, .asciz, .byte or .word data. Separate sections and mode changes are unsupported.",
        );
      data = true;
    } else {
      if (data) error(line, "Place inline data after the last instruction.");
      if (lines.length >= 4096)
        error(line, "Text exceeds the 4096 instruction display limit.");
      lines.push(line);
    }
    unit.push(statement);
  }
  if (!lines.length) error(undefined, "No instructions in the text section.");
  const encoder = new ks.Keystone(
    wide ? ks.ARCH_ARM64 : ks.ARCH_ARM,
    wide ? ks.MODE_LITTLE_ENDIAN : ks.MODE_ARM,
  );
  const decoder = new cs.Capstone(
    wide ? cs.ARCH_ARM64 : cs.ARCH_ARM,
    cs.MODE_ARM,
  );
  try {
    const result = encoder.asm(unit.join("\n"), base);
    if (result.failed || !result.mc?.length)
      error(
        undefined,
        "Keystone could not assemble this " +
          (wide ? "A64" : "A32") +
          " program. Check operands and labels.",
      );
    const bytes = Uint8Array.from(result.mc),
      size = lines.length * 4;
    if (bytes.length < size || bytes.length > 1048576)
      error(undefined, "Invalid or oversized ARM image.");
    const instructions = decoder
      .disasm(bytes.subarray(0, size), base)
      .map((r, k) => ({
        address: Number(r.address),
        line: lines[k],
        bytes: bytes.slice(4 * k, 4 * k + 4),
        mnemonic: r.mnemonic,
        operands: r.op_str,
      }));
    if (instructions.length !== lines.length)
      error(
        lines[instructions.length],
        "Capstone could not decode this instruction.",
      );
    const entry = symbols._start ?? symbols.main ?? base;
    return {
      bytes,
      instructions,
      entry,
      symbols,
      warnings: [],
      regions: [
        {
          name: ".text",
          start: base,
          size,
          mapped: Math.ceil(bytes.length / page) * page,
        },
        { name: "Stack", start: stackTop - 65536, size: 65536, mapped: 65536 },
      ],
    };
  } finally {
    encoder.close();
    decoder.close();
  }
}
export function armEmulator(
  uc: Unicorn,
  program: Program,
  mode: ArmMode,
): Emulator<string> {
  const wide = mode === "arm64",
    arch = wide ? "ARM64" : "ARM";
  const cpu = new uc.Unicorn(wide ? uc.ARCH_ARM64 : uc.ARCH_ARM, uc.MODE_ARM);
  const ids = new Map(armNames(mode).map((n) => [n, uc[`${arch}_REG_${n}`]]));
  function id(name: string) {
    const key = ids.get(name);
    if (key === undefined) throw Error("Unknown register " + name);
    return key;
  }
  const api: Emulator<string> = {
    read(name) {
      return BigInt.asUintN(
        wide ? 64 : 32,
        wide ? cpu.reg_read_i64(id(name)) : BigInt(cpu.reg_read_i32(id(name))),
      );
    },
    write(name, value) {
      if (wide) cpu.reg_write_i64(id(name), BigInt.asIntN(64, value));
      else cpu.reg_write_i32(id(name), Number(BigInt.asIntN(32, value)));
    },
    memory: (a, n) => new Uint8Array(cpu.mem_read(a, n)).slice(),
    patch: (a, b) => cpu.mem_write(a, b),
    step: () =>
      cpu.emu_start(
        Number(api.read("PC")),
        base + program.regions[0]!.size,
        0,
        1,
      ),
    close: () => cpu.close(),
  };
  try {
    for (const r of program.regions) {
      cpu.mem_map(r.start, r.mapped, r.name === ".text" ? 5 : 3);
      api.patch(r.start, new Uint8Array(r.mapped));
    }
    api.patch(base, program.bytes);
    api.write("SP", BigInt(stackTop - 16));
    api.write("PC", BigInt(program.entry));
    return api;
  } catch (e) {
    api.close();
    throw e;
  }
}
