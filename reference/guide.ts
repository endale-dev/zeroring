export interface Lesson {
  name: string;
  forms: string;
  purpose: string;
  flags: string;
  example: string;
  mistake: string;
}
export const guide: Record<string, Lesson> = Object.create(null);
const arithmetic = "CF, PF, AF, ZF, SF, OF",
  logic = "SF, ZF, PF from result. CF and OF clear. AF undefined.";
function entry(
  name: string,
  forms: string,
  purpose: string,
  example: string,
  mistake: string,
  flags = "Unchanged",
) {
  guide[name] = {
    name,
    forms,
    purpose,
    example: name + " " + example,
    mistake,
    flags,
  };
}
entry(
  "mov",
  "dest, src",
  "Copy a value. Writing a 32-bit register clears the upper 32 bits.",
  "eax, 42",
  "Ordinary MOV cannot copy directly between two memory operands.",
);
entry(
  "lea",
  "reg, [address]",
  "Calculate an effective address without loading its contents.",
  "rsi, [rel message]",
  "Use MOV to read the bytes stored there.",
);
entry(
  "movzx",
  "reg, r/m8 or r/m16",
  "Extend a smaller unsigned value with zero bits.",
  "eax, byte [rsi]",
  "There is no 32-to-64 form. MOV to a 32-bit register already clears high bits.",
);
entry(
  "movsx",
  "reg, r/m8 or r/m16",
  "Extend by repeating the sign bit.",
  "rax, bl",
  "Use MOVSXD for a signed dword to qword conversion.",
);
entry(
  "add",
  "dest, src",
  "Add the source to the destination. The low bits of the sum replace the destination.",
  "rax, rbx",
  "CF indicates unsigned carry. OF indicates signed overflow.",
  arithmetic,
);
entry(
  "sub",
  "dest, src",
  "Subtract the source from the destination.",
  "eax, 3",
  "Operand order determines the sign. CF indicates unsigned borrow.",
  arithmetic,
);
for (const signed of [false, true]) {
  const prefix = signed ? "i" : "";
  entry(
    prefix + "mul",
    signed ? "r/m or reg, src [, imm]" : "r/m",
    "Multiply " +
      (signed ? "signed" : "unsigned") +
      " integers. One-operand qword form writes RDX:RAX.",
    "rbx",
    "The one-operand form reads RAX implicitly at qword width.",
    "CF and OF indicate truncation. SF, ZF, AF, PF undefined.",
  );
  entry(
    prefix + "div",
    "r/m",
    "Divide the " +
      (signed ? "signed" : "unsigned") +
      " double-width dividend. At qword width, quotient goes to RAX and remainder to RDX.",
    "rcx",
    (signed
      ? "Sign extend RAX with CQO."
      : "Clear RDX for a 64-bit dividend.") +
      " A zero divisor or oversized quotient faults.",
    "Arithmetic flags undefined.",
  );
}
for (const name of ["inc", "dec"])
  entry(
    name,
    "r/m",
    name === "inc" ? "Add one." : "Subtract one.",
    "rcx",
    "CF is preserved. Use ADD or SUB if carry matters.",
    "PF, AF, ZF, SF, OF",
  );
entry(
  "cmp",
  "left, right",
  "Set subtraction flags and discard the result.",
  "eax, 10",
  "A later arithmetic instruction can overwrite these flags before the jump.",
  arithmetic,
);
entry(
  "test",
  "left, right",
  "Set flags from a bitwise AND and discard the result.",
  "rax, rax",
  "ZF indicates that no selected bits are set.",
  logic,
);
entry(
  "jmp",
  "label or r/m64",
  "Transfer control unconditionally.",
  "again",
  "A backward jump needs a reachable exit path.",
);
for (const [name, condition] of Object.entries({
  je: "equal (ZF = 1)",
  jne: "unequal (ZF = 0)",
  jg: "signed greater (ZF = 0 and SF = OF)",
  jl: "signed less (SF ≠ OF)",
  ja: "unsigned above (CF = 0 and ZF = 0)",
  jb: "unsigned below (CF = 1)",
  jge: "signed greater or equal (SF = OF)",
  jle: "signed less or equal (ZF = 1 or SF ≠ OF)",
  jbe: "unsigned below or equal (CF = 1 or ZF = 1)",
  jae: "unsigned above or equal (CF = 0)",
  jz: "zero (ZF = 1)",
  jnz: "nonzero (ZF = 0)",
}))
  entry(
    name,
    "label",
    "Jump if " + condition + ". Otherwise continue with the next instruction.",
    "done",
    "Check the order of the preceding CMP and the signedness of its operands.",
  );
entry(
  "push",
  "reg, memory or immediate (one operand)",
  "Decrement RSP and store the operand on the stack.",
  "rbp",
  "A normal 64-bit push consumes eight bytes even for a small immediate.",
);
entry(
  "pop",
  "reg or memory",
  "Load the top value and advance the stack pointer.",
  "rbp",
  "Restore saved registers in reverse order.",
);
entry(
  "call",
  "label or r/m64",
  "Push the next instruction address and transfer control.",
  "square",
  "Balance stack changes before returning.",
);
entry(
  "ret",
  "[imm16]",
  "Pop a return address into RIP.",
  "",
  "The entry point has no caller here. Use exit to finish.",
);
for (const [name, purpose] of Object.entries({
  xor: "Set bits where operands differ.",
  and: "Keep bits set in both operands.",
  or: "Set bits present in either operand.",
}))
  entry(
    name,
    "dest, src",
    purpose,
    name === "xor" ? "eax, eax" : "al, 0x0f",
    "This changes the destination and clears CF and OF.",
    logic,
  );
entry(
  "not",
  "r/m",
  "Invert every bit.",
  "eax",
  "Two’s complement negation also adds one.",
);
entry(
  "neg",
  "r/m",
  "Subtract the operand from zero.",
  "rax",
  "The most negative signed value overflows.",
  arithmetic,
);
for (const [name, purpose] of Object.entries({
  shl: "Shift left, filling low bits with zeros.",
  shr: "Shift right, filling high bits with zeros.",
  sar: "Shift right, replicating the sign bit.",
}))
  entry(
    name,
    "r/m, 1 | CL | imm8",
    purpose,
    "rax, 1",
    "Counts are masked. SAR rounds negative values toward minus infinity.",
    "Zero count preserves flags. For count one, CF gets the shifted bit, SF, ZF, PF and OF update. AF undefined. OF undefined for larger counts.",
  );
entry(
  "nop",
  "none",
  "Advance RIP without changing general registers.",
  "",
  "Instruction padding still consumes space.",
);
entry(
  "syscall",
  "implicit registers",
  "Request a service using RAX. Arguments begin in RDI, RSI and RDX. This environment handles read, write, exit and exit_group.",
  "",
  "RCX and R11 are clobbered. Read returns a byte count in RAX.",
  "User flags saved in R11 by the educational layer.",
);
