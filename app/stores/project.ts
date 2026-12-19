import { defineStore } from "pinia";
import { hello } from "../../examples/hello";
import type { Diagnostic } from "../../engine/types";
export const useProject = defineStore("project", () => {
  const file = ref({
    id: "main",
    name: "main.asm",
    source: hello,
    lines: [] as number[],
  });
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
  return { file, line, column, current, jump, problems, word, toggle };
});
