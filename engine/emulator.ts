import type { Unicorn } from "./native";
import {
  stackTop,
  names,
  type Program,
  type RegisterState,
  type Emulator,
} from "./types";
export function emulator(uc: Unicorn, program: Program): Emulator {
  const cpu = new uc.Unicorn(uc.ARCH_X86, uc.MODE_64);
  const api: Emulator = {
    read: (name) => BigInt.asUintN(64, cpu.reg_read_i64(uc[`X86_REG_${name}`]!)),
    write: (name, value) =>
      cpu.reg_write_i64(uc[`X86_REG_${name}`]!, BigInt.asIntN(64, value)),
    memory: (address, size) =>
      new Uint8Array(cpu.mem_read(address, size)).slice(),
    patch: (address, bytes) => cpu.mem_write(address, bytes),
    step: () =>
      cpu.emu_start(
        Number(api.read("RIP")),
        program.regions[0]!.start + program.regions[0]!.size,
        0,
        1,
      ),
    close: () => cpu.close(),
  };
  try {
    for (const r of program.regions)
      cpu.mem_map(r.start, r.mapped, r.name === ".text" ? 5 : 3);
    // The WASM allocator may recycle pages when a CPU is reset.
    for (const r of program.regions)
      api.patch(r.start, new Uint8Array(r.mapped));
    for (const r of program.regions)
      if (r.name === ".text" || r.name === ".data") {
        const offset = r.start - program.regions[0]!.start;
        api.patch(r.start, program.bytes.subarray(offset, offset + r.size));
      }
    api.write("RIP", BigInt(program.entry));
    api.write("RSP", BigInt(stackTop - 16));
    api.write("RFLAGS", 0x202n);
    return api;
  } catch (e) {
    cpu.close();
    throw e;
  }
}
export function registers(cpu: Emulator) {
  return Object.fromEntries(
    names.map((name) => [name, cpu.read(name)]),
  ) as RegisterState;
}
