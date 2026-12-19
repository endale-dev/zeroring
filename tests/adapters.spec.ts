import { test, expect } from "@playwright/test";
test("mapped assembly and real stack", async ({ page }) => {
  await page.goto("/nasm/nasm.js");
  expect(
    await page.evaluate("import('/runtime/check.js').then(x=>x.check())"),
  ).toEqual([[4, 5, 6, 7], 42, 42, 514, 0x403000]);
});
