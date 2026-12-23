import { test, expect } from "@playwright/test";
test("assemble, step, run and inspect the static app", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") console.log(msg.text().slice(0, 300));
  });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/x86_64");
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
  await page.goto("/x86_64");
  await expect(page.locator("footer")).toContainText("Ready", {
    timeout: 20000,
  });
  await page.getByTitle("Examples", { exact: true }).click();
  await page.getByRole("button", { name: /Reading terminal input/ }).click();
  await page.getByRole("button", { name: "History", exact: true }).click();
  await page.keyboard.press("Control+Enter");
  await page.locator("#stdin").fill("Zoë");
  await page.keyboard.press("Control+Shift+Enter");
  await page.keyboard.press("Control+Shift+Enter");
  await expect(page.locator("#stdin")).toBeVisible();
  await expect(page.locator("#stdin")).toHaveValue("Zoë");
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
  await page.getByRole("button", { name: "Terminal", exact: true }).click();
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
  expect(
    await page
      .locator("footer")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.screenshot({ path: ".research/phone.png" });
  await page.getByRole("button", { name: "Output", exact: true }).click();
  await expect(page.locator(".console")).toBeVisible();
  await page.keyboard.press("F5");
  await expect(page.locator("footer")).toContainText("Exited");
});
test("editor changes, step over and memory inspector", async ({ page }) => {
  await page.goto("/x86_64");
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
  await page.goto("/x86_64");
  const footer = page.locator("footer");
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  await page.getByRole("button", { name: "Run options" }).click();
  await page
    .getByRole("button", { name: "1 instruction / sec", exact: true })
    .click();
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
  await expect(footer).toContainText("Exited");
  await expect(footer).toContainText("8 instructions");
  await page.getByRole("button", { name: "Terminal", exact: true }).click();
  await expect(page.locator(".xterm-rows")).toContainText("Hello, ZeroRing!");
  await expect(page.locator(".zr-next")).toHaveCount(0);
  await page.getByTitle("Reset", { exact: true }).click();
  await expect(footer).toContainText("Ready");
  await expect(page.locator(".zr-last,.zr-recent")).toHaveCount(0);
});

test("F5 ignores saved speed and F4 runs to a temporary stop", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("zr.options", JSON.stringify({ speed: 1 })),
  );
  await page.goto("/x86_64");
  const footer = page.locator("footer");
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Exited", { timeout: 2500 });
  await page.getByTitle("Reset", { exact: true }).click();
  await expect(footer).toContainText("Ready");
  await page.locator(".view-line").first().click();
  await page.getByRole("button", { name: "Run options" }).click();
  await page.getByRole("button", { name: /Run to cursor/ }).click();
  await expect(page.locator(".toast")).toContainText(
    "No instruction on line 1",
  );
  await expect(footer).toContainText("0 instructions");
  await page.locator(".view-line").nth(15).click();
  await page.keyboard.press("F4");
  await expect(footer).toContainText("Paused", { timeout: 2500 });
  await expect(footer).toContainText("4 instructions");
  await expect(page.locator(".step-key")).toContainText("Next 16");
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Exited", { timeout: 2500 });
  await expect(footer).toContainText("8 instructions");
  await expect(
    page.locator(".step-key,.zr-next,.zr-last,.zr-recent"),
  ).toHaveCount(0);
  await page.keyboard.press("F5");
  await expect(page.locator(".xterm-rows")).toContainText("Hello, ZeroRing!");
  await expect(footer).toContainText("Exited");
});

test("pause a full-speed loop and continue to a new breakpoint", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("zr.options", JSON.stringify({ maxSteps: 10000000 })),
  );
  await page.goto("/x86_64");
  const footer = page.locator("footer");
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  await page.locator(".view-line").first().click();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText("again: inc rax\njmp again");
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Running");
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Paused");
  const rax = page.locator(".reg").first().locator(":scope > span");
  const value = BigInt((await rax.innerText()).trim());
  expect(value).toBeGreaterThan(0n);
  await page.locator(".view-line").nth(1).click();
  await page.keyboard.press("F9");
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Breakpoint");
  await expect(page.locator(".step-key")).toContainText("Next 2");
  const resumed = BigInt((await rax.innerText()).trim());
  expect([value, value + 1n]).toContain(resumed);
  await page.keyboard.press("Shift+F5");
  await expect(footer).toContainText("Stopped");
});

test("full-width output, contextual inspector, and temporary focus mode", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/x86_64");
  const footer = page.locator("footer");
  const cpu = page.locator(".inspector");
  const panel = page.locator(".bottom");
  const editor = page.locator("article.editor");
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  expect((await editor.boundingBox())!.width / 1366).toBeCloseTo(0.7, 2);
  expect((await panel.boundingBox())!.width).toBe(1366);
  const handle = (await page.locator(".handle.vertical").boundingBox())!;
  await page.mouse.move(handle.x + 3, handle.y + 30);
  await page.mouse.down();
  await page.mouse.move(840, handle.y + 30);
  await page.mouse.up();
  const resized = (await editor.boundingBox())!.width;
  expect(resized).toBeLessThan(860);
  await page.getByTitle("Toggle inspector").click();
  await expect(cpu).toBeHidden();
  await page.keyboard.press("F11");
  await expect(cpu).toBeVisible();
  expect((await editor.boundingBox())!.width).toBe(resized);
  await expect(cpu.locator(".instruction")).toContainText("Copy a value");
  await expect(cpu.locator(".last-change")).toContainText("RAX ← 0x1");
  await expect(cpu.locator(".reg").first().locator(".zeros")).toHaveText(
    "0x000000000000000",
  );
  await cpu.getByRole("button", { name: "Flags", exact: true }).click();
  await expect(cpu.locator(".flag")).toHaveCount(9);
  await cpu.getByRole("button", { name: "Details", exact: true }).click();
  await expect(cpu.locator(".delta").first()).toContainText("RAX");
  await panel.getByRole("button", { name: "Disassembly", exact: true }).click();
  await panel.locator(".decoded").nth(2).click();
  await expect(cpu.locator(".detail-view")).toContainText(
    "Calculate an effective address",
  );
  await page.screenshot({ path: ".research/disassembly.png" });
  await page.keyboard.press("Control+Shift+Enter");
  await expect(cpu).toBeHidden();
  await expect(page.locator("header")).toBeHidden();
  await expect(panel.locator(".console")).toBeVisible();
  await page.keyboard.press("F11");
  await expect(footer).toContainText("2 instructions");
  await expect(cpu).toBeHidden();
  await page.screenshot({ path: ".research/focus.png" });
  await page.getByTitle(/Exit focus mode/).click();
  await expect(panel.locator(".disasm")).toBeVisible();
  await expect(cpu).toBeVisible();
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Exited");
  await expect(cpu).toBeHidden();
  await page.reload();
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  await expect(panel.locator(".disasm")).toBeVisible();
  await expect(cpu).toBeHidden();
  await page.getByTitle("Toggle inspector").click();
  expect((await editor.boundingBox())!.width).toBe(resized);
  await page.getByTitle("Settings (Ctrl+,)").click();
  await page.getByRole("button", { name: "Restore panel layout" }).click();
  await expect(cpu).toBeVisible();
  await expect(panel.locator(".console")).toBeVisible();
});

test("CPU picker and switching preserve independent source and breakpoints", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  const x = page.getByRole("link", { name: /x86-64/ });
  await expect(x).toHaveAttribute("href", "/x86_64");
  await expect(page.getByRole("link", { name: /RISC-V/ })).toHaveAttribute(
    "href",
    "/riscv",
  );
  await expect(page.getByRole("link", { name: /ARM32/ })).toHaveAttribute(
    "href",
    "/arm",
  );
  await expect(page.getByRole("link", { name: /ARM64/ })).toHaveAttribute(
    "href",
    "/arm64",
  );
  await page.screenshot({ path: ".research/landing.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: ".research/landing-phone.png" });
  await page.setViewportSize({ width: 1366, height: 768 });
  await x.click();
  const footer = page.locator("footer");
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  const pick = page.getByLabel("Switch CPU");
  await expect(pick).toHaveValue("/x86_64");
  await page.locator(".view-line").first().click();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText("mov rax, 12345\ninc rax");
  await page.keyboard.press("F9");
  await pick.selectOption("/riscv");
  await expect(page).toHaveURL(/\/riscv\/?$/);
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  await expect(pick).toHaveValue("/riscv");
  await expect(page.locator(".view-lines")).toContainText("Hello, RISC-V!");
  await page.keyboard.press("F11");
  await expect(footer).toContainText("Paused");
  await page.screenshot({ path: ".research/riscv.png" });
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Exited");
  await expect(page.locator(".xterm-rows")).toContainText("Hello, RISC-V!");
  await page.locator(".view-line").first().click();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText("li t0, 999");
  await pick.selectOption("/x86_64");
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  await expect(page.locator(".view-lines")).toContainText("12345");
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Breakpoint");
  await pick.selectOption("/riscv");
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  await expect(page.locator(".view-lines")).toContainText("999");
  await page.getByTitle("Choose a CPU").click();
  await expect(
    page.getByRole("heading", { name: "Choose a CPU" }),
  ).toBeVisible();
});
test("RV64 examples, I/O, disassembly, step over, memory and limits", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/riscv");
  const footer = page.locator("footer");
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  async function example(name: string, key = "F5") {
    await page.getByTitle("Examples", { exact: true }).click();
    await page.getByRole("button", { name: new RegExp(name) }).click();
    await page.keyboard.press(key);
  }
  await example("Add two numbers");
  await expect(page.locator(".xterm-rows")).toContainText("42");
  await example("Sum a loop");
  await expect(page.locator(".xterm-rows")).toContainText("55");
  await example("Read an integer");
  await page.locator("#stdin").fill("21", { timeout: 8000 });
  await page.locator("#stdin").press("Enter");
  await expect(page.locator(".xterm-rows")).toContainText("42");
  await example("Function call", "F11");
  await expect(footer).toContainText("Paused");
  await page.keyboard.press("F10");
  await expect(footer).toContainText("Line 5");
  await page.keyboard.press("F5");
  await expect(page.locator(".xterm-rows")).toContainText("49");
  await example("64-bit memory");
  const a0 = page
    .locator(".rv-reg")
    .filter({ has: page.getByText("a0", { exact: true }) });
  await expect(a0).toContainText("0x000020000000002A");
  await page.getByRole("button", { name: "Disassembly", exact: true }).click();
  await expect(page.locator(".decoded").first()).toContainText("addi");
  await page.getByRole("button", { name: "Memory", exact: true }).click();
  await expect(page.locator(".memrow").first()).toContainText("2A");
  await page.locator(".view-line").first().click();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText("bad_instruction x1, x2");
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Error");
  await expect(page.locator(".bottom .error").last()).toContainText(
    "bad_instruction",
  );
  expect(errors).toEqual([]);
});

test("RV64 source breakpoints, run to cursor, stdout, and instruction limit", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("zr.options", JSON.stringify({ maxSteps: 30 })),
  );
  await page.goto("/riscv");
  const footer = page.locator("footer");
  await expect(footer).toContainText("Ready", { timeout: 20000 });
  const lines = page.locator(".view-line");
  await lines.nth(6).click();
  await page.keyboard.press("F9");
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Breakpoint");
  await expect(footer).toContainText("0 instructions");
  await lines.nth(8).click();
  await page.keyboard.press("F4");
  await expect(footer).toContainText("Paused");
  await expect(footer).toContainText("3 instructions");
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Exited");
  await lines.nth(6).click();
  await page.keyboard.press("F9");
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText(
    '.data\nmsg: .ascii "output"\n.text\nmain:\nli a0,1\nla a1,msg\nli a2,6\nli a7,64\necall\nloop: j loop',
  );
  await page.keyboard.press("F5");
  await expect(footer).toContainText("Error");
  await expect(page.locator(".bottom")).toContainText(
    "Instruction limit reached",
  );
  await page.getByRole("button", { name: "Terminal", exact: true }).click();
  await expect(page.locator(".xterm-rows")).toContainText("output");
});

test("static search metadata, credits and production-only Tag Manager", async ({
  page,
  request,
  baseURL,
}) => {
  const home = await (await request.get("/")).text();
  expect(home).toContain("Choose a CPU");
  expect(home).toContain('href="/x86_64"');
  expect(home).toContain("application/ld+json");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of [
    "/",
    "/credits",
    "/examples",
    "/x86_64",
    "/riscv",
    "/arm",
    "/arm64",
  ]) {
    const html = await (await request.get(path)).text();
    expect(html).toContain(
      'rel="canonical" href="https://zeroring.dev' + path + '"',
    );
    expect(html).toContain('name="description"');
    expect(html).toContain('property="og:image"');
    expect(sitemap).toContain("<loc>https://zeroring.dev" + path + "</loc>");
  }
  const requests: string[] = [];
  await page.route("https://www.googletagmanager.com/**", (route) => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await page.goto("/credits");
  await expect(
    page.getByRole("heading", { name: "Open-source credits" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "License notices" }),
  ).toHaveAttribute("href", "/runtime/THIRD-PARTY.txt");
  const projects = page.locator(".credits section a");
  await expect(projects).toHaveCount(21);
  await expect(projects.first()).toHaveAttribute(
    "href",
    "https://github.com/keystone-engine/keystone",
  );
  await expect(page.getByRole("link", { name: /^NASM\b/ })).toHaveAttribute(
    "href",
    "https://github.com/netwide-assembler/nasm",
  );
  const repositories = await projects.evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  expect(new Set(repositories).size).toBe(repositories.length);
  for (const url of repositories) {
    expect(url).toMatch(/^https:\/\/github\.com\/[\w-]+\/[\w.-]+$/);
  }
  expect(requests).toEqual([]);
  // Serve only the generated local artifact under the production hostname.
  await page.route("https://zeroring.dev/**", async (route) => {
    const url = new URL(route.request().url());
    await route.fulfill({
      response: await request.get(baseURL + url.pathname + url.search),
    });
  });
  await page.goto("https://zeroring.dev/");
  await expect(
    page.getByRole("heading", { name: "Choose a CPU" }),
  ).toBeVisible();
  const id = process.env.NUXT_PUBLIC_GTM_ID ?? "GTM-KDLKGKGZ";
  expect(requests).toEqual(
    id ? ["https://www.googletagmanager.com/gtm.js?id=" + id] : [],
  );
});

for (const [path, reg, expected] of [
  ["/arm", "R0", "0x0000002A"],
  ["/arm64", "X0", "0x000000000000002A"],
] as const) {
  test(
    path + " assembles, writes stdout, steps over a call and reads stdin",
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(path);
      const footer = page.locator("footer");
      await expect(footer).toContainText("Ready", { timeout: 20000 });
      await expect(page.getByLabel("Switch CPU")).toHaveValue(path);
      await page.keyboard.press("F11");
      await expect(footer).toContainText("Paused");
      await expect(page.locator(".instruction")).toContainText("mov");
      await page.keyboard.press("F5");
      await expect(footer).toContainText("Exited");
      await expect(page.locator(".xterm-rows")).toContainText("Hello, ARM!");
      async function example(name: string, key = "F5") {
        await page.getByTitle("Examples", { exact: true }).click();
        await page.getByRole("button", { name: new RegExp(name) }).click();
        await page.keyboard.press(key);
      }
      const r = page.locator('[data-reg="' + reg + '"]');
      await example("Add two numbers");
      await expect(r).toContainText(expected);
      await example("Sum a loop");
      await expect(r).toContainText("0037");
      await page.getByRole("button", { name: "Flags", exact: true }).click();
      await expect(page.locator(".flag")).toHaveCount(4);
      await expect(page.locator(".flag").nth(1).locator("strong")).toHaveText(
        "1",
      );
      await page
        .getByRole("button", { name: "Registers", exact: true })
        .click();
      await example("Function call", "F11");
      await expect(footer).toContainText("Paused");
      await page.keyboard.press("F10");
      await expect(footer).toContainText("Line 3");
      await expect(r).toContainText(expected);
      await page
        .getByRole("button", { name: "Disassembly", exact: true })
        .click();
      await expect(page.locator(".decoded").nth(1)).toContainText("bl");
      await page.screenshot({ path: ".research" + path + ".png" });
      await example("Read terminal input");
      await page.locator("#stdin").fill("ZeroRing", { timeout: 9000 });
      await page.locator("#stdin").press("Enter");
      await expect(page.locator(".xterm-rows")).toContainText("ZeroRing");
      await expect(footer).toContainText("Exited");
      const prefix = path === "/arm" ? "r" : "x";
      const lines = page.locator(".view-line");
      await lines.first().click();
      await page.keyboard.press("Control+a");
      await page.keyboard.insertText(
        [
          "adr " + prefix + "1, msg",
          "mov " + prefix + "2, #6",
          "mov " + prefix + "0, #1",
          path === "/arm" ? "mov r7, #4" : "mov x8, #64",
          "svc #0",
          'msg: .ascii "a@;//b" // preserve punctuation',
        ].join("\n"),
      );
      await lines.nth(4).click();
      await page.keyboard.press("F9");
      await page.keyboard.press("F5");
      await expect(footer).toContainText("Breakpoint");
      await expect(footer).toContainText("Line 5");
      await page.keyboard.press("F5");
      await expect(footer).toContainText("Exited");
      await page.getByRole("button", { name: "Terminal", exact: true }).click();
      await expect(page.locator(".xterm-rows")).toContainText("a@;//b");
      expect(errors).toEqual([]);
    },
  );
}

test("landing links and loop guide work without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Assembly playground",
  );
  await expect(page.locator(".list a")).toHaveCount(4);
  await expect(page.locator(".list a .chip")).toHaveCount(4);
  await expect(
    page.locator(".landing pre, .landing code, .landing .trace"),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Examples", exact: true }).click();
  await expect(page.locator("article pre")).toHaveCount(4);
  await expect(page.locator("article .open")).toHaveCount(4);
  await page.close();
});

for (const [name, path, sum, counter] of [
  ["x86-64", "/x86_64", "RAX", "RCX"],
  ["RISC-V", "/riscv", "T0", "T1"],
  ["ARM32", "/arm", "R0", "R1"],
  ["ARM64", "/arm64", "X0", "X1"],
] as const) {
  test(
    "loop guide opens and steps in the " + name + " debugger",
    async ({ page }) => {
      await page.goto("/examples");
      const open = page.getByRole("link", {
        name: "Open in the " + name + " debugger",
      });
      await expect(open).toHaveAttribute("href", path + "#sum");
      await open.click();
      const footer = page.locator("footer");
      await expect(footer).toContainText("Ready", { timeout: 20000 });
      await expect(page.locator(".view-lines")).toContainText("again");
      const total = page.locator('[data-reg="' + sum + '"]');
      const remaining = page.locator('[data-reg="' + counter + '"]');
      // Next line, sum and counter before and after each instruction.
      const states = [
        [1, 0, 0],
        [2, 0, 0],
        [4, 0, 3],
        [5, 3, 3],
        [6, 3, 2],
        [4, 3, 2],
        [5, 5, 2],
        [6, 5, 1],
        [4, 5, 1],
        [5, 6, 1],
        [6, 6, 0],
        [0, 6, 0],
      ] as const;
      for (const [step, [next, value, left]] of states.entries()) {
        if (step) {
          await page.keyboard.press("F11");
          await expect(footer).toContainText(step + " instruction");
          if (next) await expect(footer).toContainText("Line " + next);
        }
        await expect(total).toContainText("000" + value);
        await expect(remaining).toContainText("000" + left);
      }
      await expect(footer).toContainText("Exited");
      await page.goto("/examples");
      await open.click();
      await expect(footer).toContainText("Ready", { timeout: 20000 });
      await expect(page.locator(".editor .tabs")).toContainText("main.asm");
      await expect(page.locator(".editor .tabs")).not.toContainText(
        "sum-1.asm",
      );
    },
  );
}
