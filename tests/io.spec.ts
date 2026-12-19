import { test, expect } from "@playwright/test";
import { hello } from "../examples/hello";
import { createEngine, run } from "./harness";
test("write and exit", async ({ page }) => {
  const send = await createEngine(page);
  await send({ type: "assemble", source: hello });
  const s = (await send(run)).snapshot!;
  expect(s.exit).toBe(0);
  expect(new TextDecoder().decode(s.output[0])).toBe("Hello, ZeroRing!\n");
  expect(s.regs.RCX).toBe(s.regs.RIP);
  expect(s.regs.R11).toBe(s.regs.RFLAGS);
});
test("partial utf8 read and EOF", async ({ page }) => {
  const send = await createEngine(page);
  await send({
    type: "assemble",
    source:
      "xor edi,edi\nlea rsi,[rel buf]\nmov edx,2\nsyscall\nmov r8,rax\nxor eax,eax\nsyscall\nmov r9,rax\nxor eax,eax\nsyscall\nsection .bss\nbuf resb 2",
  });
  expect((await send(run)).snapshot?.status).toBe("Waiting");
  const s = (await send({ type: "input", value: "éx", eof: false })).snapshot!;
  expect(s.regs.R8).toBe(2n);
  expect(s.regs.R9).toBe(1n);
  expect(s.status).toBe("Waiting");
  expect(
    (await send({ type: "input", value: "", eof: true })).snapshot?.regs.RAX,
  ).toBe(0n);
});
