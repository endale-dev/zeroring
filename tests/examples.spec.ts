import { test, expect } from "@playwright/test";
import { examples } from "../examples/library";
import { createEngine, run } from "./harness";
for (const e of examples)
  test(e.title, async ({ page }) => {
    const send = await createEngine(page);
    const result = await send({ type: "assemble", source: e.source });
    expect(result.errors).toBeUndefined();
    let s = (await send(run)).snapshot!;
    if (e.input)
      s = (await send({ type: "input", value: e.input, eof: false })).snapshot!;
    expect(s.status, JSON.stringify(s.diagnostics)).toBe("Exited");
    if (e.reg) expect(s.regs[e.reg]).toBe(e.value);
    if (e.output) expect(new TextDecoder().decode(s.output[0])).toBe(e.output);
  });
