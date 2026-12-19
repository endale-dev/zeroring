import { expect, it } from "vitest";
import { format, aliases, parseRegister } from "../engine/values";
it("preserves 64-bit values and rejects overflow", () => {
  expect(format(parseRegister("-1"), "Hex")).toBe("0xFFFFFFFFFFFFFFFF");
  expect(format(0x8000000000000000n, "Signed")).toBe("-9223372036854775808");
  expect(() => parseRegister("18446744073709551616")).toThrow();
  expect(aliases("RAX")[2]).toEqual(["AH", 8, 8]);
});
