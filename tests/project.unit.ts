import { expect, it, vi } from "vitest";
import { ref, computed, watch, nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { useProject } from "../app/stores/project";
it("preserves source, tabs and breakpoint lines through reload and deletion", async () => {
  const storage = new Map();
  vi.stubGlobal("localStorage", {
    setItem: (k: string, v: string) => storage.set(k, v),
    getItem: (k: string) => storage.get(k),
  });
  vi.stubGlobal("ref", ref);
  vi.stubGlobal("computed", computed);
  vi.stubGlobal("watch", watch);
  vi.stubGlobal("shallowRef", ref);
  vi.stubGlobal("useLayout", () => ({ notify: vi.fn() }));
  setActivePinia(createPinia());
  const p = useProject();
  p.open("main.asm", "nop");
  p.toggle(1);
  await nextTick();
  setActivePinia(createPinia());
  const restored = useProject();
  expect(restored.tabs).toHaveLength(2);
  expect(restored.file).toMatchObject({
    name: "main-2.asm",
    source: "nop",
    lines: [1],
  });
  restored.remove();
  expect(restored.file.name).toBe("main.asm");
  await nextTick();
  vi.unstubAllGlobals();
});
