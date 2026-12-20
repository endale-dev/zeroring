export interface Nasm {
  FS: {
    writeFile(name: string, source: string): void;
    readFile(name: string): Uint8Array;
    readFile(name: string, opts: { encoding: "utf8" }): string;
  };
  callMain(args: string[]): number;
}
interface Cpu {
  reg_read_i32(id: number): number;
  reg_write_i32(id: number, value: number): void;
  reg_read_i64(id: number): bigint;
  reg_write_i64(id: number, value: bigint): void;
  mem_map(address: number, size: number, permissions: number): void;
  mem_read(address: number, size: number): Uint8Array;
  mem_write(address: number, bytes: Uint8Array): void;
  emu_start(start: number, end: number, timeout: number, count: number): void;
  close(): void;
}
export interface Unicorn {
  Unicorn: new (arch: number, mode: number) => Cpu;
  ARCH_X86: number;
  ARCH_ARM: number;
  ARCH_ARM64: number;
  MODE_ARM: number;
  MODE_64: number;
  [key: `X86_REG_${string}`]: number;
  [key: `ARM_REG_${string}`]: number;
  [key: `ARM64_REG_${string}`]: number;
}
export interface Capstone {
  ARCH_X86: number;
  ARCH_ARM: number;
  ARCH_ARM64: number;
  MODE_ARM: number;
  MODE_64: number;
  Capstone: new (
    arch: number,
    mode: number,
  ) => {
    disasm(
      bytes: Uint8Array,
      address: number,
      count?: number,
    ): Array<{
      address: bigint;
      size: number;
      mnemonic: string;
      op_str: string;
    }>;
    close(): void;
  };
}
export async function load<T>(
  name:
    | "keystone"
    | "unicorn_arm"
    | "unicorn_aarch64"
    | "unicorn"
    | "capstone"
    | "nasm",
  printErr?: (s: string) => void,
): Promise<T> {
  const url = "/runtime/" + name + ".js";
  const { default: factory } = await import(/* @vite-ignore */ url);
  return factory({
    locateFile: (file: string) =>
      (name === "nasm" ? "/nasm/" : "/runtime/") + file,
    printErr,
  });
}
