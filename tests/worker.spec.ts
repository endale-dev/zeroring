import { test, expect } from "@playwright/test";
import { createEngine, run } from "./harness";
test("worker reset, step and limit", async ({ page }) => {
  const send = await createEngine(page);
  const p = await send({
    type: "assemble",
    source: "mov eax,41\ninc eax\njmp $",
  });
  expect(p.errors).toBeUndefined();
  expect((await send({ ...run, type: "step" })).snapshot?.regs.RAX).toBe(41n);
  const result = (await send(run)).snapshot!;
  expect(result.regs.RAX).toBe(42n);
  expect(result.count).toBe(1000);
  expect(result.status).toBe("Error");
  expect((await send({ type: "reset" })).snapshot?.regs.RAX).toBe(0n);
  await page.evaluate("cpu.terminate()");
});
