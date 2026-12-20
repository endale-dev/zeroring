import { armExamples } from "../../examples/arm";
import { rv, arm, path } from "../target";
import { cpus } from "../cpus";
import { rvHello } from "../../examples/riscv";
import { defineStore } from "pinia";
import { hello } from "../../examples/hello";
import type { Diagnostic } from "../../engine/types";
export const useProject = defineStore("project", () => {
  const blank = arm
    ? ".text\n_start:\n    nop\n"
    : rv
      ? ".text\n.globl main\nmain:\n    nop\n"
      : "BITS 64\ndefault rel\n\nsection .text\n    global _start\n\n_start:\n    nop\n";
  const files = ref([
    {
      id: "main",
      name: "main.asm",
      source: arm ? armExamples(arm)[0]!.source : rv ? rvHello : hello,
      lines: [] as number[],
    },
  ]);
  const active = ref("main");
  const ui = useLayout();
  const opened = ref(["main"]);
  const key = arm
    ? "zr.projects." + arm + ".v1"
    : rv
      ? "zr.projects.riscv.v1"
      : "zr.projects.v1";
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    if (
      data?.files?.length &&
      data.files.some((f: { id: string }) => f.id === data.active)
    ) {
      files.value = data.files;
      active.value = data.active;
      opened.value = data.opened || [data.active];
    }
  } catch {
    ui.notify("Could not restore the saved session.");
  }
  const tabs = computed(() =>
    opened.value
      .map((id) => files.value.find((f) => f.id === id)!)
      .filter(Boolean),
  );
  function save(feedback = false) {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          files: files.value,
          active: active.value,
          opened: opened.value,
        }),
      );
      if (feedback) ui.notify("Saved in this browser");
    } catch {
      ui.notify(
        "Local storage full or disabled. Export your source to keep it.",
      );
    }
  }
  watch([files, active, opened], () => save(), { deep: true });
  function unique(input: string, except = "") {
    const stem =
      input
        .trim()
        .replace(/\.asm$/i, "")
        .replace(/[\\/:*?"<>|]/g, "-") || "untitled";
    let name = stem + ".asm",
      i = 1;
    while (
      files.value.some(
        (f) => f.id !== except && f.name.toLowerCase() === name.toLowerCase(),
      )
    )
      name = stem + "-" + ++i + ".asm";
    return name;
  }
  function select(id: string) {
    if (!opened.value.includes(id)) opened.value.push(id);
    active.value = id;
    ui.mobile = "Editor";
  }
  function close(id: string) {
    opened.value = opened.value.filter((x) => x !== id);
    if (active.value === id) {
      const next =
        opened.value.at(-1) || files.value.find((f) => f.id !== id)?.id;
      if (next) select(next);
      else if (files.value.length) select(id);
      else open("main.asm", blank);
    }
  }
  function remove() {
    const id = active.value;
    files.value = files.value.filter((f) => f.id !== id);
    close(id);
  }
  function create() {
    const name = prompt("New assembly file", unique("untitled"));
    if (name?.trim()) {
      open(name, blank);
      ui.side = "";
    }
  }
  const file = computed(
    () => files.value.find((f) => f.id === active.value) ?? files.value[0]!,
  );
  function open(name: string, source: string) {
    const id = crypto.randomUUID();
    files.value.push({ name: unique(name), id, source, lines: [] });
    select(id);
  }
  // The guide only links to a bundled example. Never import or run code from a URL.
  if (import.meta.client && location.hash === "#sum") {
    const sample = cpus.find((c) => c.path === path);
    if (sample) {
      const existing = files.value.find((f) => f.source === sample.source);
      if (existing) select(existing.id);
      else open("sum.asm", sample.source);
      save();
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
    }
  }
  const line = ref(1),
    column = ref(1),
    current = ref<number>(),
    jump = shallowRef<{ line: number }>(),
    problems = ref<Diagnostic[]>([]),
    word = ref("");
  function toggle(n: number) {
    const list = file.value.lines;
    const idx = list.indexOf(n);
    if (idx < 0) list.push(n);
    else list.splice(idx, 1);
  }
  return {
    tabs,
    select,
    save,
    unique,
    create,
    close,
    remove,
    files,
    active,
    open,
    file,
    line,
    column,
    current,
    jump,
    problems,
    word,
    toggle,
  };
});
