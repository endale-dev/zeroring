export const cpus = [
  {
    name: "x86-64",
    path: "/x86_64",
    isa: "NASM",
    target: "Linux x86-64",
    mark: "x86",
    color: "var(--mint)",
    code: [
      ["mov", "rax, 40"],
      ["add", "rax, 2"],
    ],
  },
  {
    name: "RISC-V",
    path: "/riscv",
    isa: "RARS",
    target: "RV64",
    mark: "RV",
    color: "var(--blue)",
    code: [
      ["li", "t0, 40"],
      ["addi", "t0, t0, 2"],
    ],
  },
];
export const site = "https://zeroring.dev";
export const repo = "https://github.com/endale-dev/zeroring";
