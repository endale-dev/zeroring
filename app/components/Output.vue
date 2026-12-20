<script setup lang="ts">
import { rv } from "../target";
import { Copy, Download, Trash2 } from "lucide-vue-next";
import { hex, octet } from "../../engine/types";
import { download } from "../files";
const ui = useLayout(),
  m = useMachine(),
  p = useProject();
const binary = ref(false);
const bytes = computed(() =>
  Array.from(
    m.program?.bytes.subarray(0, m.program.regions[0]!.size) || [],
    (v) => (binary.value ? v.toString(2).padStart(8, "0") : octet(v)),
  ).join(" "),
);
async function copy(value: string) {
  await navigator.clipboard.writeText(value);
  ui.notify("Copied");
}
</script>
<template>
  <div class="bar tabs">
    <button
      v-for="name in ui.focus
        ? ui.lower === 'Problems'
          ? ['Terminal', 'Problems']
          : ['Terminal']
        : ui.panels"
      :key="name"
      :class="{ selected: ui.lower === name }"
      @click="ui.selectPanel(name)"
    >
      {{ name
      }}<small v-if="name === 'Problems' && p.problems.length" class="error">{{
        p.problems.length
      }}</small>
    </button>
    <div v-if="ui.lower === 'Terminal'" class="output-actions flex ml-auto">
      <button title="Copy output" @click="copy(m.text)"><Copy /></button
      ><button title="Download output" @click="download('output.txt', m.text)">
        <Download /></button
      ><button title="Clear terminal" @click="m.text = ''"><Trash2 /></button>
    </div>
  </div>
  <Console v-if="ui.lower === 'Terminal'" />
  <Disassembly v-else-if="ui.lower === 'Disassembly'" />
  <Memory v-else-if="ui.lower === 'Memory'" />
  <Stack v-else-if="ui.lower === 'Stack'" />
  <div v-else-if="ui.lower === 'Machine code'" class="scroll p-3">
    <button @click="binary = !binary">
      {{ binary ? "Show hex" : "Show binary" }}
    </button>
    <button :disabled="!m.program" @click="copy(bytes)">
      <Copy />Copy .text
    </button>
    <button
      :disabled="!m.program"
      @click="download('image.bin', m.program!.bytes)"
    >
      <Download />{{ rv ? "Download .text" : "Download image" }}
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
<style>
main .output-actions button:not(.monaco-editor *) {
  padding: 0 7px;
  min-height: 28px;
  border: 0;
}
</style>
