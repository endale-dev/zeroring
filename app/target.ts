import meta from "./editor/rars.json";
import { guide as nasm, type Lesson } from "../reference/guide";
export const rv =
  typeof location !== "undefined" &&
  location.pathname.replace(/\/$/, "") === "/riscv";
export const pc = rv ? "PC" : "RIP",
  sp = rv ? "SP" : "RSP",
  fp = rv ? "S0" : "RBP";
export const language = rv ? "riscv" : "nasm";
export const rvNames = meta.names.map((n) => n.toUpperCase());
export const guide: Record<string, Lesson> = rv
  ? Object.assign(Object.create(null), meta.reference)
  : nasm;
