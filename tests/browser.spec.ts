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
  await page.getByLabel("Execution speed").selectOption("0");
  await page.getByTitle("Continue (F5)").click();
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
  await page.getByLabel("Execution speed").selectOption("0");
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
test("pause, study a step, then continue from the same CPU state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  const footer = page.locator("footer");
  const speed = page.getByLabel("Execution speed");
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  await expect(speed).toHaveValue("1");
  await page.getByTitle("Run (F5)").click();
  await expect(footer).toContainText("Line 13");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(footer).toContainText("Paused");
  await expect(page.locator(".step-key")).toContainText("Last 12");
  await expect(page.locator(".step-key")).toContainText("Next 13");
  await expect(page.locator(".zr-next")).toHaveCount(1);
  await expect(page.locator(".zr-last")).toHaveCount(1);
  const frozen = await footer.textContent();
  // Wait through a scheduled tick to catch a timer accidentally left running.
  await page.waitForTimeout(1100);
  expect(await footer.textContent()).toBe(frozen);
  await page.keyboard.press("F11");
  await expect(page.locator(".step-key")).toContainText("Last 13");
  await expect(page.locator(".step-key")).toContainText("Next 14");
  await expect(page.locator(".zr-recent")).toHaveCount(1);
  await expect(page.locator(".reg").first()).toContainText(
    "0x0000000000000001",
  );
  await page.screenshot({ path: ".research/paused.png" });
  await page.getByRole("button", { name: "Disassembly", exact: true }).click();
  await expect(page.locator(".disasm .here")).toContainText("lea");
  // NASM shortens mov rdi, 1 to the zero-extending 32-bit form.
  await expect(page.locator(".disasm .just-ran")).toContainText("mov edi, 1");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(footer).toContainText("Line 15");
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Paused");
  await expect(footer).toContainText("3 instructions");
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Running");
  await speed.selectOption("0");
  await expect(footer).toContainText("Exited");
  await expect(footer).toContainText("8 instructions");
  await expect(page.locator(".xterm-rows")).toContainText("Hello, ZeroRing!");
  await expect(page.locator(".zr-next")).toHaveCount(0);
  await page.getByTitle("Reset", { exact: true }).click();
  await expect(footer).toContainText("Ready");
  await expect(page.locator(".zr-last,.zr-recent")).toHaveCount(0);
});
