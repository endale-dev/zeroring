export const names = [
  "RAX",
  "RBX",
  "RCX",
  "RDX",
  "RSI",
  "RDI",
  "RBP",
  "RSP",
  "R8",
  "R9",
  "R10",
  "R11",
  "R12",
  "R13",
  "R14",
  "R15",
  "RIP",
  "RFLAGS",
] as const;
export type Register = (typeof names)[number];
export type RegisterState = Record<Register, bigint>;
export interface MemoryRegion {
  name: string;
  start: number;
  size: number;
  mapped: number;
}
export interface Instruction {
  address: number;
  bytes: Uint8Array;
  mnemonic: string;
  operands: string;
  line?: number;
}
export interface Program {
  bytes: Uint8Array;
  regions: MemoryRegion[];
  symbols: Record<string, number>;
  entry: number;
  instructions: Instruction[];
  warnings: Diagnostic[];
}
export interface Diagnostic {
  message: string;
  line?: number;
}
export interface Assembler {
  assemble(source: string): Promise<Program>;
}
export interface Disassembler {
  decode(bytes: Uint8Array, address: number): Instruction[];
}
export interface Emulator<R extends string = Register> {
  read(name: R): bigint;
  write(name: R, value: bigint): void;
  memory(address: number, size: number): Uint8Array;
  patch(address: number, data: Uint8Array): void;
  step(): void;
  close(): void;
}
export const base = 0x401000,
  stackTop = 0x800000,
  page = 4096;
export function regionFor(regions: MemoryRegion[], address: number, size = 1) {
  return regions.find(
    (r) => address >= r.start && address + size <= r.start + r.mapped,
  );
}
export const hex = (v: number | bigint, width = 0) =>
  "0x" + v.toString(16).toUpperCase().padStart(width, "0");
export const octet = (value: number) =>
  value.toString(16).padStart(2, "0").toUpperCase();
