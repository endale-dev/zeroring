import meta from "./editor/rars.json";
import { guide as nasm, type Lesson } from "../reference/guide";
import { armGuide } from "../reference/arm";
import { armNames, type ArmMode } from "../engine/armRegisters";
export const path =
  typeof location === "undefined"
    ? "/x86_64"
    : location.pathname.replace(/\/$/, "");
export const rv = path === "/riscv";
export const arm: ArmMode | undefined =
  path === "/arm" ? "arm" : path === "/arm64" ? "arm64" : undefined;
export const pc = arm || rv ? "PC" : "RIP",
  sp = arm || rv ? "SP" : "RSP",
  fp = rv ? "S0" : arm === "arm" ? "R11" : arm ? "X29" : "RBP";
export const bits = arm === "arm" ? 32 : 64;
export const language = arm ?? (rv ? "riscv" : "nasm");
export const rvNames = meta.names.map((n) => n.toUpperCase());
export const armRegs = arm ? armNames(arm) : [];
export const guide: Record<string, Lesson> = arm
  ? armGuide(arm)
  : rv
    ? Object.assign(Object.create(null), meta.reference)
    : nasm;
