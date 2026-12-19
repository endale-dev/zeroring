import { test, expect } from "@playwright/test";
import { createEngine, run } from "./harness";
test("step over and stop inside a call", async ({ page }) => {
  const send = await createEngine(page);
  const p = (
    await send({
      type: "assemble",
      source: "call fn\nmov eax,1234\njmp end\nfn: inc ebx\nret\nend: nop",
    })
  ).program!;
  expect(
    p.instructions.slice(0, 2).map((i) => [i.line, i.bytes.length]),
  ).toEqual([
    [1, 5],
    [2, 5],
  ]);
  const over = { ...run, type: "over" as const };
  const step = await send(over);
  expect(step.snapshot?.regs.RIP).toBe(BigInt(p.entry + 5));
  expect(step.snapshot?.regs.RBX).toBe(1n);
  await send({ type: "reset" });
  const stop = await send({ ...over, breaks: [p.symbols.fn!] });
  expect(stop.snapshot?.status).toBe("Breakpoint");
  expect(stop.snapshot?.count).toBe(1);
  expect((await send(run)).snapshot?.regs.RAX).toBe(1234n);
});
test("undefined symbol line", async ({ page }) => {
  const send = await createEngine(page);
  const response = await send({
    type: "assemble",
    source: "bits 64\nmov rax, missing",
  });
  expect(response.errors?.[0]?.line).toBe(2);
});
