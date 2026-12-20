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

test("a temporary target can stop inside a call and respects earlier breakpoints", async ({
  page,
}) => {
  const send = await createEngine(page);
  const p = (
    await send({
      type: "assemble",
      source: "call fn\njmp done\nfn: inc eax\nret\ndone: nop",
    })
  ).program!;
  const inside = await send({ ...run, until: p.symbols.fn! });
  expect(inside.snapshot?.status).toBe("Paused");
  expect(inside.snapshot?.regs.RIP).toBe(BigInt(p.symbols.fn!));
  expect(inside.snapshot?.count).toBe(1);
  await send({ type: "reset" });
  const stopped = await send({
    ...run,
    until: p.symbols.done!,
    breaks: [p.symbols.fn!],
  });
  expect(stopped.snapshot?.status).toBe("Breakpoint");
  const resumed = await send({ ...run, breaks: [p.symbols.fn!] });
  expect(resumed.snapshot?.status).toBe("Exited");
  expect(resumed.snapshot?.regs.RAX).toBe(1n);
});
