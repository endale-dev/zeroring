import { hex, type Register } from "./types";
export function format(value: bigint, mode: string, bits = 64) {
  const n = BigInt.asUintN(bits, value);
  switch (mode) {
    case "Signed":
      return BigInt.asIntN(bits, n).toString();
    case "Unsigned":
      return n.toString();
    case "Binary":
      return n.toString(2).padStart(bits, "0").match(/.{8}/g)?.join(" ");
    case "ASCII":
      return Array.from({ length: bits / 8 }, (_, i) => {
        const c = Number((n >> BigInt(i * 8)) & 255n);
        return c >= 32 && c < 127 ? String.fromCharCode(c) : "·";
      }).join("");
    default:
      return hex(n, bits / 4);
  }
}
export function aliases(name: Register) {
  if (name === "RFLAGS") return [];
  const r = name.slice(1),
    ext = /^\d/.test(r),
    high = /^[ABCD]X$/.test(r);
  return [
    [ext ? name + "D" : "E" + r, 32, 0],
    [ext ? name + "W" : r, 16, 0],
    ...(high ? [[r[0] + "H", 8, 8]] : []),
    ...(name === "RIP"
      ? []
      : [[ext ? name + "B" : high ? r[0] + "L" : r + "L", 8, 0]]),
  ] as [string, number, number][];
}
export function parseRegister(s: string) {
  if (!/^(?:-?\d+|0x[\da-f]+|0b[01]+)$/i.test(s.trim()))
    throw Error("Use an integer, 0x hex or 0b binary.");
  const v = BigInt(s);
  if (v < -(1n << 63n) || v >= 1n << 64n) throw Error("Value exceeds 64 bits.");
  return BigInt.asUintN(64, v);
}
