import { test, expect } from "@playwright/test";
import { createEngine, run } from "./harness";
for (const [source, pattern] of [
  ["mov eax,[0]", "memory"],
  ["div ecx", "division"],
  ["ud2", "instruction"],
  ["mov eax,999\nsyscall", "Unsupported"],
  ["mov rsp,0x7f0000\npush rax", "stack"],
])
  test("preserve CPU on " + source, async ({ page }) => {
    const send = await createEngine(page);
    await send({ type: "assemble", source: "mov ebx,23\n" + source });
    const s = (await send(run)).snapshot!;
    expect(s.status).toBe("Error");
    expect(s.regs.RBX).toBe(23n);
    expect(s.diagnostics[0]?.message).toMatch(new RegExp(pattern!, "i"));
  });
test("step a repeated string instruction", async ({ page }) => {
  const send = await createEngine(page);
  await send({
    type: "assemble",
    source:
      "lea rdi,[rel buf]\nmov ecx,4\nmov al,42\nrep stosb\nsection .bss\nbuf resb 4",
  });
  const { snapshot: s } = await send(run);
  expect(s?.count).toBe(4);
  expect(s?.regs.RCX).toBe(0n);
});
test("invalid syscall buffer returns EFAULT", async ({ page }) => {
  const send = await createEngine(page);
  await send({
    type: "assemble",
    source: "mov eax,1\nmov edi,1\nmov edx,4\nsyscall",
  });
  expect((await send(run)).snapshot?.regs.RAX).toBe(BigInt.asUintN(64, -14n));
});
