import { test, expect } from "@playwright/test";
import { createEngine, run } from "./harness";
test("little endian and reset", async ({ page }) => {
  const send = await createEngine(page);
  await send({
    type: "assemble",
    source: "mov dword [rel buf],0x12345677\ninc dword [rel buf]\nsection .bss\nbuf resd 1",
  });
  await send(run);
  const { found } = await send({ type: "search", bytes: [120, 86, 52, 18] });
  expect(found).toBe(0x402000);
  const read = async () =>
    Array.from(
      (await send({ type: "memory", address: found! })).snapshot!.memory.slice(
        0,
        4,
      ),
    );
  expect(await read()).toEqual([120, 86, 52, 18]);
  await send({ type: "reset" });
  expect(await read()).toEqual([0, 0, 0, 0]);
});
