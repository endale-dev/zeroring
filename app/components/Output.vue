<script setup lang="ts">
import {
  ChevronDown,
  Copy,
  Download,
  Terminal as Prompt,
  MemoryStick,
  Layers,
  Binary,
  CircleAlert,
  History,
} from "lucide-vue-next";
import { hex, octet } from "../../engine/types";
import { download } from "../files";
const ui = useLayout(),
  m = useMachine(),
  p = useProject();
const icons: Record<string, typeof Prompt> = {
  Terminal: Prompt,
  Memory: MemoryStick,
  Stack: Layers,
  "Machine code": Binary,
  Problems: CircleAlert,
  History,
};
const binary = ref(false);
const bytes = computed(() =>
  Array.from(
    m.program?.bytes.subarray(0, m.program.regions[0]!.size) || [],
    (v) => (binary.value ? v.toString(2).padStart(8, "0") : octet(v)),
  ).join(" "),
);
async function copy() {
  await navigator.clipboard.writeText(bytes.value);
  ui.notify("Copied text section");
}
</script>
<template>
  <div class="bar tabs">
    <button
      v-for="name in [
        'Terminal',
        'Memory',
        'Stack',
        'Machine code',
        'Problems',
        'History',
      ]"
      :key="name"
      :class="{ selected: ui.lower === name }"
      @click="ui.lower = name"
    >
      <component :is="icons[name]" />{{ name
      }}<small v-if="name === 'Problems' && p.problems.length" class="error">{{
        p.problems.length
      }}</small>
    </button>
    <button
      class="ml-auto"
      title="Collapse panel"
      @click="ui.options.bottom = false"
    >
      <ChevronDown />
    </button>
  </div>
  <Console v-if="ui.lower === 'Terminal'" />
  <Memory v-else-if="ui.lower === 'Memory'" />
  <Stack v-else-if="ui.lower === 'Stack'" />
  <div v-else-if="ui.lower === 'Machine code'" class="scroll p-3">
    <button @click="binary = !binary">
      {{ binary ? "Show hex" : "Show binary" }}
    </button>
    <button :disabled="!m.program" @click="copy"><Copy />Copy .text</button>
    <button
      :disabled="!m.program"
      @click="download('image.bin', m.program!.bytes)"
    >
      <Download />Download image
    </button>
    <div class="mono leading-6 mt-2">{{ bytes }}</div>
  </div>
  <div v-else class="scroll p-3 mono">
    <template v-if="ui.lower === 'History'"
      ><p class="muted">Last 100 instructions</p>
      <div v-for="(a, i) in m.snap?.history" :key="i">
        {{ hex(a) }} &nbsp;
        {{ m.program?.instructions.find((ins) => ins.address === a)?.mnemonic }}
      </div></template
    >
    <template v-else
      ><div
        v-for="(d, i) in p.problems"
        :key="i"
        class="error cursor-pointer"
        @click="if (d.line) p.jump = { line: d.line };"
      >
        {{ d.line }} {{ d.message }}
      </div>
      <span v-if="!p.problems.length" class="muted"
        >No problems detected.</span
      ></template
    >
  </div>
</template>
