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
  {
    name: "ARM32",
    path: "/arm",
    isa: "Keystone",
    target: "A32",
    mark: "A32",
    color: "var(--amber)",
    code: [
      ["mov", "r0, #40"],
      ["add", "r0, r0, #2"],
    ],
  },
  {
    name: "ARM64",
    path: "/arm64",
    isa: "Keystone",
    target: "AArch64",
    mark: "A64",
    color: "var(--violet)",
    code: [
      ["mov", "x0, #40"],
      ["add", "x0, x0, #2"],
    ],
  },
];
export const site = "https://zeroring.dev";
export const repo = "https://github.com/endale-dev/zeroring";
