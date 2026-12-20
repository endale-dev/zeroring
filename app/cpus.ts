export const cpus = [
  {
    name: "x86-64",
    path: "/x86_64",
    isa: "NASM",
    target: "Linux x86-64",
    title: "Online x86-64 Assembler and Debugger (NASM)",
    description:
      "Run x86-64 assembly online with NASM syntax. Set breakpoints, inspect RAX and the stack, and compare source lines with machine code and disassembly.",
    registers: ["rax", "rcx"],
    source: `    mov  rax, 0
    mov  rcx, 3
again:
    add  rax, rcx
    dec  rcx
    jnz  again`,
    explanation:
      "NASM puts the destination first. The add instruction writes the sum back to RAX. Each dec subtracts one from RCX and sets the zero flag when the counter reaches zero. The jnz instruction jumps back only while that flag is clear.",
    experiment:
      "Set a breakpoint on dec. Each stop shows the new sum in RAX before RCX changes.",
  },
  {
    name: "RISC-V",
    path: "/riscv",
    isa: "RARS",
    target: "RV64",
    title: "Online RISC-V Simulator and Assembly Debugger (RV64)",
    description:
      "Assemble and step through RV64 programs in a browser with RARS. Inspect RISC-V registers by ABI name, follow branches and try interactive ecall examples.",
    registers: ["t0", "t1"],
    source: `    li   t0, 0
    li   t1, 3
again:
    add  t0, t0, t1
    addi t1, t1, -1
    bne  t1, zero, again`,
    explanation:
      "RISC-V compares registers in the branch itself. The addi instruction adds −1 to t1. Then bne compares t1 with zero, a register that always reads as 0. The branch repeats while the two values differ.",
    experiment:
      "In Disassembly, compare li with the instruction RARS emits. In Registers, find t0 and t1 under their numeric names x5 and x6.",
  },
  {
    name: "ARM32",
    path: "/arm",
    isa: "Keystone",
    target: "A32",
    title: "Online ARM32 Assembly Emulator and Debugger (A32)",
    description:
      "Write and run 32-bit ARM assembly online in A32 mode. Step through A32 instructions, inspect R0–R12 and see how arithmetic changes the CPSR flags.",
    registers: ["r0", "r1"],
    source: `    mov  r0, #0
    mov  r1, #3
again:
    add  r0, r0, r1
    subs r1, r1, #1
    bne  again`,
    explanation:
      "In A32, the s in subs tells the processor to update the condition flags. When R1 falls to zero, the Z bit in CPSR becomes 1 and bne falls through. The final sum stays in R0.",
    experiment:
      "Open Flags and step through the last subtraction. Look for the change in Z before the branch executes.",
  },
  {
    name: "ARM64",
    path: "/arm64",
    isa: "Keystone",
    target: "AArch64",
    title: "Online ARM64 Assembler and Debugger (AArch64)",
    description:
      "Run AArch64 assembly online with Keystone and Unicorn. Follow ARM64 branches, check 64-bit X registers and watch the NZCV flags change as you step.",
    registers: ["x0", "x1"],
    source: `    mov  x0, #0
    mov  x1, #3
again:
    add  x0, x0, x1
    subs x1, x1, #1
    b.ne again`,
    explanation:
      "AArch64 uses 64-bit X registers here. The subs instruction updates NZCV, the four condition flags. The b.ne branch tests Z and goes back to again when the last subtraction produced a nonzero result.",
    experiment:
      "Try replacing b.ne again with cbnz x1, again. This version checks X1 directly, so you can also replace subs with sub and still get 6.",
  },
];
export const site = "https://zeroring.dev";
export const repo = "https://github.com/endale-dev/zeroring";
