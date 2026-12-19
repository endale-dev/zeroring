import { test, expect } from "@playwright/test";
test("assemble, step, run and inspect the static app", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") console.log(msg.text().slice(0, 300));
  });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready", {
    timeout: 25000,
  });
  await expect(
    page
      .locator(".view-line")
      .nth(11)
      .locator("span")
      .filter({ hasText: /^mov$/ }),
  ).toBeVisible();
  await page.screenshot({ path: ".research/initial.png" });
  await page.getByTitle("Step Into (F11)").click();
  await expect(page.locator("footer")).toContainText("Paused");
  await expect(page.locator(".reg").first()).toContainText(
    "0x0000000000000001",
  );
  await page.getByTitle("Run (F5)").click();
  await expect(page.locator(".console")).toContainText(
    "Process exited with code 0",
  );
  await expect(page.locator(".xterm-rows")).toContainText("Hello, ZeroRing!");
  await page.getByRole("button", { name: "Memory", exact: true }).click();
  await expect(page.locator(".memrow").first()).toContainText("0x00401000");
  await page.getByTitle("Reset", { exact: true }).click();
  await expect(page.locator("footer")).toContainText("Ready");
  await page.keyboard.press("Shift+F5");
  await expect(page.locator("footer")).toContainText("Stopped");
  await page.keyboard.press("F5");
  await expect(page.locator("footer")).toContainText("Exited");
  await page.keyboard.press("Control+f");
  await expect(page.locator(".find-widget")).toBeVisible();
  expect(errors).toEqual([]);
});
test("files, breakpoint, themes and phone views", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready", {
    timeout: 20000,
  });
  await page.getByTitle("Examples", { exact: true }).click();
  await page.getByRole("button", { name: /Reading terminal input/ }).click();
  await page.keyboard.press("Control+Enter");
  await page.locator("#stdin").fill("Zoë");
  await page.locator("#stdin").press("Enter");
  await expect(page.locator(".xterm-rows")).toContainText("Zoë");
  await page.getByTitle("Switch theme").click();
  await page.screenshot({ path: ".research/light.png" });
  await page.reload();
  await expect(page.locator("main")).toHaveClass(/light/);
  await expect(page.locator(".editor .tabs")).toContainText(
    "reading-terminal-input.asm",
  );
  await expect(page.locator("footer")).toContainText("Ready");
  await page
    .locator(".editor .tabs button")
    .filter({ hasText: "main.asm" })
    .click();
  await page.getByTitle("Assemble", { exact: true }).click();
  await expect(page.locator("footer")).toContainText("Ready");
  await page.locator(".view-line").nth(13).click();
  await page.keyboard.press("F9");
  await page.keyboard.press("F5");
  await expect(page.locator("footer")).toContainText("Breakpoint");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "CPU", exact: true }).click();
  await expect(page.locator(".regs")).toBeVisible();
  await page.screenshot({ path: ".research/phone.png" });
  await page.getByRole("button", { name: "Output", exact: true }).click();
  await expect(page.locator(".console")).toBeVisible();
});
test("editor changes, step over and memory inspector", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready", {
    timeout: 20000,
  });
  await page.locator(".view-line").first().click();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText(
    "call subroutine\njmp done\nsubroutine: push 42\npop rax\nret\ndone: nop",
  );
  await page.keyboard.press("F10");
  await expect(page.locator("footer")).toContainText("Paused");
  await expect(page.locator(".reg").first()).toContainText(
    "0x000000000000002A",
  );
  await page.getByRole("button", { name: "Stack", exact: true }).click();
  await expect(page.locator(".stack .sp")).toContainText("RSP");
  await page.getByRole("button", { name: "Disassembly" }).click();
  await expect(page.locator(".disasm .here")).toContainText("jmp");
  await page.getByRole("button", { name: "Memory", exact: true }).click();
  await page.locator('input[placeholder="Address, RSP, symbol"]').fill("rsp");
  await page
    .locator('input[placeholder="Address, RSP, symbol"]')
    .press("Enter");
  await expect(page.locator(".memrow").last()).toContainText("0x007FFFF0");
});
