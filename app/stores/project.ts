import { defineStore } from "pinia";
import { hello } from "../../examples/hello";
import type { Diagnostic } from "../../engine/types";
export const useProject = defineStore("project", () => {
  const files = ref([
    {
      id: "main",
      name: "main.asm",
      source: hello,
      lines: [] as number[],
    },
  ]);
  const active = ref("main");
  const file = computed(
    () => files.value.find((f) => f.id === active.value) ?? files.value[0]!,
  );
  function open(name: string, source: string) {
    const id = crypto.randomUUID();
    files.value.push({ name, id, source, lines: [] });
    active.value = id;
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
