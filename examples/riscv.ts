import type { Example } from "./library";
export const rvHello = `.data
    message: .asciz "Hello, RISC-V!\\n"

.text
.globl main
main:
    la a0, message
    li a7, 4          # Print string
    ecall

    li a7, 10         # Exit
    ecall
`;
export const rvExamples: Example[] = [
  {
    title: "Hello World",
    level: "Beginner",
    goal: "Print a string with an environment call.",
    source: rvHello,
    expected: "Hello, RISC-V!",
  },
  {
    title: "Add two numbers",
    level: "Beginner",
    goal: "Add immediate values and print the result.",
    expected: "42",
    source: `.text
main:
    li t0, 40
    addi a0, t0, 2
    li a7, 1
    ecall
    li a7, 10
    ecall`,
  },
  {
    title: "Read an integer",
    level: "Beginner",
    goal: "Read and double a number.",
    expected: "Enter 21 to print 42",
    source: `.text
main:
    li a7, 5
    ecall
    add a0, a0, a0
    li a7, 1
    ecall
    li a7, 10
    ecall`,
  },
  {
    title: "Sum a loop",
    level: "Intermediate",
    goal: "Branch while the counter is nonzero.",
    expected: "55",
    source: `.text
main:
    li t0, 10
    li a0, 0
loop:
    add a0, a0, t0
    addi t0, t0, -1
    bnez t0, loop
    li a7, 1
    ecall
    li a7, 10
    ecall`,
  },
  {
    title: "Function call",
    level: "Intermediate",
    goal: "Watch ra and step over a call.",
    expected: "49",
    source: `.text
main:
    li a0, 7
    jal ra, square
    li a7, 1
    ecall
    li a7, 10
    ecall
square:
    mul a0, a0, a0
    ret`,
  },
  {
    title: "64-bit memory",
    level: "Advanced",
    goal: "Store and load a value beyond 32 bits.",
    expected: "a0 = 0x20000000002A",
    source: `.data
result: .dword 0
.text
main:
    li t0, 1
    slli t0, t0, 45
    addi t0, t0, 42
    la t1, result
    sd t0, 0(t1)
    ld a0, 0(t1)
    li a7, 10
    ecall`,
  },
];
