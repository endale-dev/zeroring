import { hello } from "./hello";
import type { Register } from "../engine/types";
export interface Example {
  title: string;
  level: string;
  goal: string;
  source: string;
  expected: string;
  reg?: Register;
  value?: bigint;
  input?: string;
  output?: string;
}
export const examples: Example[] = [
  {
    title: "Hello World",
    level: "Beginner",
    goal: "Write a UTF-8 string using the Linux convention.",
    source: hello,
    expected: "Hello, ZeroRing!",
    output: "Hello, ZeroRing!\n",
  },
];
let level = "Beginner";
function add(
  title: string,
  goal: string,
  body: string,
  value: bigint,
  reg: Register = "RAX",
) {
  const expected = reg + " = " + value;
  const source =
    "BITS 64\ndefault rel\n; " +
    goal +
    "\n; Expected " +
    expected +
    "\nsection .text\nglobal _start\n_start:\n" +
    body
      .split("|")
      .map((s) => (s.endsWith(":") || s.startsWith("section") ? s : "    " + s))
      .join("\n");
  examples.push({ title, goal, source, expected, level, value, reg });
}
add(
  "Register movement",
  "Copy a value, then change the original.",
  "mov rbx, 42|mov rax, rbx|xor ebx, ebx",
  42n,
);
add(
  "Register aliases",
  "Combine two bytes inside AX.",
  "xor eax, eax|mov ah, 1|mov al, 2",
  258n,
);
add(
  "Addition and subtraction",
  "Follow the running total.",
  "mov eax, 10|add eax, 20|sub eax, 4",
  26n,
);
add(
  "Multiplication and division",
  "Clear the high dividend before unsigned division.",
  "mov eax, 7|imul eax, 6|xor edx, edx|mov ecx, 3|div ecx",
  14n,
);
add(
  "Constants and variables",
  "Compare an assembly-time constant with a memory load.",
  "factor equ 6|mov eax, [count]|imul eax, factor|section .data|count dd 7",
  42n,
);
add(
  "Signed and unsigned numbers",
  "Switch between signed and unsigned to inspect minus one.",
  "mov rax, -1",
  18446744073709551615n,
);
add(
  "Little-endian memory",
  "Load the lowest-address byte of a dword.",
  "movzx eax, byte [item]|section .data|item dd 0x12345678",
  120n,
);
level = "Intermediate";
add(
  "Comparisons and flags",
  "CMP sets ZF without writing the operands.",
  "mov ebx, 10|cmp ebx, 10|sete al",
  1n,
);
add(
  "Conditional jumps",
  "Skip the assignment when the comparison is equal.",
  "mov eax, 7|cmp eax, 7|je done|xor eax, eax|done:|nop",
  7n,
);
add(
  "Loops",
  "Sum the first five positive integers.",
  "mov ecx, 5|again:|add eax, ecx|dec ecx|jnz again",
  15n,
);
add(
  "Arrays",
  "Use a scaled index to read the third element.",
  "lea rsi, [items]|mov ecx, 2|mov eax, [rsi + rcx*4]|section .data|items dd 10, 20, 30",
  30n,
);
add(
  "String length",
  "Stop scanning at the zero terminator.",
  'lea rsi, [text]|scan:|cmp byte [rsi + rax], 0|je done|inc rax|jmp scan|done:|nop|section .data|text db "ZeroRing", 0',
  8n,
);
add(
  "Stack operations",
  "Pop two values in reverse order.",
  "push 21|push 8|pop rbx|pop rax|sub rax, rbx",
  13n,
);
add(
  "Functions",
  "Pass an argument in EDI and return a square.",
  "mov edi, 7|call square|jmp done|square:|mov eax, edi|imul eax, edi|ret|done:|nop",
  49n,
);
examples.push({
  title: "Reading terminal input",
  level,
  goal: "Request up to 64 bytes and echo exactly the number received.",
  expected: "Echoes your line",
  input: "Hello!\n",
  output: "Hello!\n",
  source: `BITS 64
default rel
section .bss
    buffer resb 64
section .text
_start:
    ; Type a line. Read returns its byte count.
    xor eax, eax
    xor edi, edi
    lea rsi, [buffer]
    mov edx, 64
    syscall
    ; Echo the same bytes to stdout.
    mov rdx, rax
    mov eax, 1
    mov edi, 1
    syscall
    mov eax, 60
    xor edi, edi
    syscall`,
});
add(
  "ASCII to integer conversion",
  "Multiply the accumulated number by ten before adding each digit.",
  'lea rsi, [digits]|mov ecx, 3|again:|imul eax, 10|movzx edx, byte [rsi]|sub edx, "0"|add eax, edx|inc rsi|dec ecx|jnz again|section .data|digits db "123"',
  123n,
);
add(
  "Integer to ASCII conversion",
  "Divide by ten and add the ASCII offset to both digits.",
  'mov eax, 42|xor edx, edx|mov ecx, 10|div ecx|add al, "0"|add dl, "0"|mov ah, dl',
  12852n,
);
level = "Advanced";
add(
  "Nested function calls",
  "Follow two return addresses on the stack.",
  "call outer|jmp done|outer:|call inner|inc eax|ret|inner:|mov eax, 41|ret|done:|nop",
  42n,
);
add(
  "Stack frames",
  "Save the previous base pointer and allocate a local slot.",
  "push rbp|mov rbp, rsp|sub rsp, 16|mov qword [rbp-8], 42|mov rax, [rbp-8]|leave",
  42n,
);
add(
  "Recursive factorial",
  "Preserve each factor across a recursive call.",
  "mov edi, 5|call fact|jmp done|fact:|mov eax, 1|cmp edi, 1|jbe base|push rdi|dec edi|call fact|pop rdi|imul rax, rdi|base:|ret|done:|nop",
  120n,
);
add(
  "Fibonacci sequence",
  "Advance two neighboring terms ten times.",
  "mov ebx, 1|mov ecx, 10|again:|xchg eax, ebx|add ebx, eax|dec ecx|jnz again",
  55n,
);
add(
  "Array reversal",
  "Swap symmetric bytes and inspect the result at items.",
  "lea rsi, [items]|lea rdi, [items+3]|mov ecx, 2|swap:|mov al, [rsi]|xchg al, [rdi]|mov [rsi], al|inc rsi|dec rdi|dec ecx|jnz swap|mov eax, [items]|section .data|items db 1,2,3,4",
  0x01020304n,
);
add(
  "Structure-like memory layouts",
  "Read the second field using a constant offset.",
  "age equ 4|lea rsi, [person]|movzx eax, byte [rsi+age]|section .data|person dd 1001|db 28",
  28n,
);
add(
  "Bit manipulation",
  "Extract bits four through seven.",
  "mov eax, 0xab|shr eax, 4|and eax, 15",
  10n,
);
add(
  "Memory copying",
  "Copy four bytes from data into zero-filled storage.",
  "lea rsi, [src]|lea rdi, [dst]|mov ecx, 4|cld|rep movsb|mov eax, [dst]|section .data|src db 1,2,3,4|section .bss|dst resb 4",
  0x04030201n,
);
