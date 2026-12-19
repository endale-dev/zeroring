import { test, expect } from "@playwright/test";
import { createEngine, run } from "./harness";
test("alias, zero extension, carry, zero and branch", async ({ page }) => {
  const send = await createEngine(page);
  await send({
    type: "assemble",
    source:
      "mov rax,-1\nmov ah,0x12\nmov rbx,rax\nmov eax,0xffffffff\nadd eax,1\njnz bad\nmov ecx,1\nbad: nop",
  });
  const { snapshot: s } = await send(run);
  expect(s?.regs.RBX).toBe(0xffffffffffff12ffn);
  expect(s?.regs.RAX).toBe(0n);
  expect(s?.regs.RCX).toBe(1n);
  expect(s!.regs.RFLAGS & 65n).toBe(65n);
});
