export type ArmMode = "arm" | "arm64";
export function armNames(mode: ArmMode) {
  const wide = mode === "arm64";
  return [
    ...Array.from({ length: wide ? 31 : 13 }, (_, i) => (wide ? "X" : "R") + i),
    ...(wide ? ["SP", "PC", "NZCV"] : ["SP", "LR", "PC", "CPSR"]),
  ];
}
