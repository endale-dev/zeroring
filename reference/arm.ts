import type { Lesson } from "./guide";
import type { ArmMode } from "../engine/armRegisters";
export function armGuide(mode: ArmMode) {
  const wide = mode === "arm64",
    r = wide ? "x" : "r";
  const result: Record<string, Lesson> = Object.create(null);
  function add(
    name: string,
    args: string,
    purpose: string,
    flags = "Unchanged",
  ) {
    const forms = args.replaceAll("%", r);
    result[name] = {
      name,
      forms,
      purpose,
      flags,
      example: (name + " " + forms).trim(),
      mistake: "",
    };
  }
  add("mov", "%0, #42", "Copy a value into a register.");
  add("adr", "%1, message", "Compute the address of a nearby label.");
  add("add", "%0, %1, #1", "Add two values.");
  add("sub", "%0, %1, #1", "Subtract the second value from the first.");
  add(
    "adds",
    "%0, %1, #1",
    "Add and update the condition flags.",
    "N, Z, C, V",
  );
  add(
    "subs",
    "%0, %1, #1",
    "Subtract and update the condition flags.",
    "N, Z, C, V",
  );
  add(
    "cmp",
    "%0, #0",
    "Set flags from a subtraction and discard the result.",
    "N, Z, C, V",
  );
  add("mul", "%0, %1, %2", "Multiply and keep the low register-width bits.");
  add("b", "target", "Jump to a label.");
  add(
    "bl",
    "function",
    "Save the return address in the link register and branch.",
  );
  add(wide ? "b.ne" : "bne", "loop", "Branch when the zero flag is clear.");
  add(wide ? "b.eq" : "beq", "done", "Branch when the zero flag is set.");
  if (wide) add("ret", "", "Return to the address in x30 by default.");
  else add("bx", "lr", "Branch to a register address. Use lr to return.");
  add("ldr", "%0, [%1]", "Load a value from memory.");
  add("str", "%0, [%1]", "Store a value in memory.");
  add(
    "svc",
    "#0",
    wide
      ? "Use x8 for the Linux service number and x0–x2 for arguments."
      : "Use r7 for the Linux service number and r0–r2 for arguments.",
  );
  add("nop", "", "Advance without changing general-purpose registers.");
  for (const [name, action] of [
    ["and", "AND"],
    ["orr", "OR"],
    ["eor", "exclusive OR"],
  ] as const)
    add(name, "%0, %1, %2", "Compute bitwise " + action + ".");
  return result;
}
