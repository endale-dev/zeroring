import type { Capstone } from "./native";
import type { Disassembler, Instruction } from "./types";
export function disassembler(cs: Capstone): Disassembler {
  return {
    decode(bytes, address) {
      const decoder = new cs.Capstone(cs.ARCH_X86, cs.MODE_64);
      const result: Instruction[] = [];
      try {
        let offset = 0;
        while (offset < bytes.length) {
          const rows = decoder.disasm(
            bytes.subarray(offset),
            address + offset,
            4097 - result.length,
          );
          for (const row of rows) {
            result.push({
              address: Number(row.address),
              bytes: bytes.slice(offset, offset + row.size),
              mnemonic: row.mnemonic,
              operands: row.op_str,
            });
            offset += row.size;
          }
          if (!rows.length) {
            result.push({
              address: address + offset,
              bytes: bytes.slice(offset, offset + 1),
              mnemonic: "db",
              operands: "undecodable byte",
            });
            offset++;
          }
          if (result.length > 4096)
            throw Error("Text exceeds the 4096 instruction display limit.");
        }
        return result;
      } finally {
        decoder.close();
      }
    },
  };
}
