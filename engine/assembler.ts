import {
  base,
  page,
  stackTop,
  type Assembler,
  type Diagnostic,
  type Disassembler,
  type MemoryRegion,
} from "./types";
import { load, type Nasm } from "./native";

const header = [
  "BITS 64",
  "org 0x401000",
  "[map all image.map]",
  "section .text",
  "section .data align=4096",
  "section .bss align=4096",
  "section .text",
];
const fromHex = (s: string) => parseInt(s, 16);
export function parseMap(map: string) {
  const regions: MemoryRegion[] = [];
  const symbols: Record<string, number> = Object.create(null);
  for (const row of map.split("\n")) {
    const fields = row.trim().split(/\s+/);
    if (fields.length === 6 && ["progbits", "nobits"].includes(fields[4]!)) {
      const start = fromHex(fields[0]!),
        size = fromHex(fields[3]!),
        name = fields[5]!;
      if (
        ![".text", ".data", ".bss"].includes(name) ||
        start !== fromHex(fields[1]!) ||
        start % page ||
        start < base ||
        start + size > base + 0x100000
      )
        throw Error(
          "Use standard .text, .data and .bss sections within 1 MiB.",
        );
      if (size)
        regions.push({
          name,
          start,
          size,
          mapped: Math.ceil(size / page) * page,
        });
    } else if (fields.length === 3 && /^[0-9a-f]+$/i.test(fields[1]!))
      symbols[fields[2]!] = fromHex(fields[1]!);
  }
  const code = regions[0];
  if (!code || code.name !== ".text" || code.start !== base)
    throw Error("No executable instructions in .text.");
  regions.push({
    name: "Stack",
    start: stackTop - 65536,
    size: 65536,
    mapped: 65536,
  });
  return { regions, symbols };
}
export function sourceMap(listing: string) {
  let text = true;
  const lines = new Map<number, number>();
  for (const row of listing.split("\n")) {
    const section = row
      .slice(39)
      .match(/^\s*(?:<\d+>\s*)?\[?\s*(?:section|segment)\s+(\.[\w.]+)/i);
    if (section) text = section[1] === ".text";
    const loc = row.match(/^\s*(\d+)\s+([\da-f]{8})\s/i);
    if (text && loc)
      lines.set(base + fromHex(loc[2]!), Number(loc[1]) - header.length);
  }
  return lines;
}
export function assembler(decoder: Disassembler): Assembler {
  return {
    async assemble(source) {
      if (source.length > 131072) throw Error("Source exceeds 128 KiB.");
      const messages: string[] = [];
      const mod = await load<Nasm>("nasm", (s) => messages.push(s));
      mod.FS.writeFile("main.asm", [...header, source, ""].join("\n"));
      let status = 1;
      try {
        status = mod.callMain([
          "-f",
          "bin",
          "-l",
          "image.lst",
          "-o",
          "image.bin",
          "main.asm",
        ]);
      } catch (e) {
        if (!messages.length) throw e;
      }
      const warnings: Diagnostic[] = messages.map((s) => {
        const m = s.match(/^main.asm:(\d+):\s*(.*)$/);
        return m
          ? { line: Math.max(1, Number(m[1]) - header.length), message: m[2]! }
          : { message: s };
      });
      if (status || messages.some((s) => s.includes("error:")))
        throw Object.assign(Error(warnings[0]?.message || "NASM failed"), {
          diagnostics: warnings,
        });
      const bytes = mod.FS.readFile("image.bin");
      const read = (name: string) =>
        mod.FS.readFile(name, { encoding: "utf8" });
      const { regions, symbols } = parseMap(read("image.map"));
      const lines = sourceMap(read("image.lst"));
      const instructions = decoder.decode(
        bytes.subarray(0, regions[0]!.size),
        base,
      );
      for (const ins of instructions) ins.line = lines.get(ins.address);
      return {
        bytes,
        regions,
        symbols,
        instructions,
        entry: symbols._start ?? base,
        warnings,
      };
    },
  };
}
