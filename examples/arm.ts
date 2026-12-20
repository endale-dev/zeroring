import type { ArmMode } from "../engine/armRegisters";
import type { Example } from "./library";
export function armExamples(mode: ArmMode): Example[] {
  const wide = mode === "arm64",
    r = wide ? "x" : "r",
    id = wide ? "x8" : "r7";
  const exit = `mov ${r}0, #0
    mov ${id}, #${wide ? 93 : 1}
    svc #0`;
  const write = `mov ${r}0, #1
    mov ${id}, #${wide ? 64 : 4}
    svc #0`;
  return [
    {
      title: "Hello World",
      level: "Beginner",
      goal: "Write a message with svc.",
      expected: "Hello, ARM!",
      source: `.text
.global _start
_start:
    adr ${r}1, message
    mov ${r}2, #12
    ${write}

    ${exit}

message: .ascii "Hello, ARM!\\n"
`,
    },
    {
      title: "Add two numbers",
      level: "Beginner",
      goal: "Step through register arithmetic.",
      expected: r + "0 = 42",
      source: `mov ${r}0, #40
add ${r}0, ${r}0, #2`,
    },
    {
      title: "Sum a loop",
      level: "Intermediate",
      goal: "Watch the zero flag stop a loop.",
      expected: r + "0 = 55",
      source: `    mov ${r}0, #0
    mov ${r}1, #10
loop:
    add ${r}0, ${r}0, ${r}1
    subs ${r}1, ${r}1, #1
    ${wide ? "b.ne" : "bne"} loop`,
    },
    {
      title: "Function call",
      level: "Intermediate",
      goal: "Step over a branch with link.",
      expected: r + "0 = 42",
      source: `    mov ${r}0, #21
    bl twice
    b done
twice:
    add ${r}0, ${r}0, ${r}0
    ${wide ? "ret" : "bx lr"}
done:
    nop`,
    },
    {
      title: "Read terminal input",
      level: "Advanced",
      goal: "Read a line into the stack and echo it.",
      expected: "Echo one line",
      source: `    sub sp, sp, #64
    mov ${r}1, sp
    mov ${r}2, #64
    mov ${r}0, #0
    mov ${id}, #${wide ? 63 : 3}
    svc #0
    mov ${r}2, ${r}0
    ${write}
    add sp, sp, #64
    ${exit}`,
    },
  ];
}
