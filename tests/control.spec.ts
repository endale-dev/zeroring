import { test, expect } from "@playwright/test";
import { createEngine, run } from "./harness";
test("pause between batches, edit and resume", async ({ page }) => {
  const send = await createEngine(page);
  await send({
    type: "assemble",
    source: "inc rax\njmp $\nsection .data\nitem dq 5",
  });
  await page.evaluate(
    `cpu.postMessage({type:'run',breaks:[],limits:{speed:5,maxTime:2000,maxSteps:100}})`,
  );
  const paused = await send({ type: "pause" });
  expect(paused.snapshot?.status).toBe("Paused");
  expect(paused.snapshot?.regs.RAX).toBe(1n);
  const edit = await send({
    type: "register",
    name: "RBX",
    value: 0xfffffffffffffff0n,
  });
  expect(edit.snapshot?.regs.RBX).toBe(0xfffffffffffffff0n);
  await send({ type: "memory", address: 0x402000, value: 77 });
  expect(
    (await send({ type: "memory", address: 0x402000 })).snapshot?.memory[0],
  ).toBe(77);
  expect((await send({ ...run, type: "step" })).snapshot?.count).toBe(2);
});
test("signed arithmetic and macro expansion", async ({ page }) => {
  const send = await createEngine(page);
  const p = await send({
    type: "assemble",
    source:
      "%define FACTOR -3\nmov rax,14\nimul rax,FACTOR\nmov r8,rax\nadd rax,42",
  });
  expect(p.errors).toBeUndefined();
  const { snapshot: s } = await send(run);
  expect(BigInt.asIntN(64, s!.regs.R8)).toBe(-42n);
  expect(s!.regs.RAX).toBe(0n);
  expect(s!.regs.RFLAGS & 64n).toBe(64n);
});
test("elapsed time limit", async ({ page }) => {
  const send = await createEngine(page);
  await send({ type: "assemble", source: "jmp $" });
  const s = (
    await send({ ...run, limits: { ...run.limits, speed: 1, maxTime: 100 } })
  ).snapshot!;
  expect(s.diagnostics[0]?.message).toContain("Time limit");
});
