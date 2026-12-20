<script setup lang="ts">
import { hex, octet, type Instruction } from "../../engine/types";
const ui = useLayout(),
  m = useMachine(),
  p = useProject();
import { guide } from "../../reference/guide";
const lesson = computed(() => guide[selected.value?.mnemonic || ""]);
const choice = shallowRef<Instruction>();
const selected = computed(() => choice.value ?? m.current);
watch(
  () => [m.snap?.regs.RIP, m.program],
  async () => {
    choice.value = undefined;
    await nextTick();
    if (m.tracing)
      document
        .querySelector(".disasm .here")
        ?.scrollIntoView({ block: "nearest" });
  },
);
function choose(i: Instruction) {
  choice.value = i;
  if (i.line) p.jump = { line: i.line };
}
function toggle(i: Instruction) {
  if (i.line && p.file.lines.includes(i.line)) p.toggle(i.line);
  else
    m.points = m.points.includes(i.address)
      ? m.points.filter((a) => a !== i.address)
      : [...m.points, i.address];
}
</script>
<template>
  <div class="bar tabs">
    <button
      v-for="name in ['Registers', 'Disassembly', 'Details']"
      :key="name"
      :class="{ selected: ui.upper === name }"
      @click="ui.upper = name"
    >
      {{ name }}
    </button>
    <select
      v-if="ui.upper === 'Registers'"
      v-model="ui.options.format"
      aria-label="Number representation"
      class="ml-auto"
    >
      <option
        v-for="f in ['Hex', 'Unsigned', 'Signed', 'Binary', 'ASCII']"
        :key="f"
      >
        {{ f }}
      </option>
    </select>
  </div>
  <template v-if="ui.upper === 'Registers'"><Registers /><Flags /></template>
  <template v-else>
    <div v-if="ui.upper === 'Disassembly'" class="scroll disasm mono">
      <div
        v-for="i in m.program?.instructions"
        :key="i.address"
        :class="{
          here: m.tracing && m.current === i,
          picked: choice === i,
          'just-ran':
            m.tracing && m.current !== i && m.snap?.last?.address === i.address,
          recent:
            m.current !== i &&
            m.snap?.last?.address !== i.address &&
            m.recent.has(i.address),
        }"
        @click="choose(i)"
      >
        <button
          :title="'Toggle breakpoint at ' + hex(i.address)"
          @click.stop="toggle(i)"
        >
          {{ m.breaks.includes(i.address) ? "●" : "○" }}
        </button>
        <span class="muted">{{ hex(i.address) }}</span>
        <span
          ><b>{{ i.mnemonic }}</b> {{ i.operands
          }}<small>{{ Array.from(i.bytes, octet).join(" ") }}</small></span
        >
      </div>
    </div>
    <div v-if="selected" class="p-4 border-t border-[var(--edge)]">
      <p class="caption mb-2">
        {{ choice ? "Selected" : "Current" }} instruction
      </p>
      <code class="accent"
        >{{ selected.mnemonic }} {{ selected.operands }}</code
      >
      <div class="mono muted mt-2">
        {{ hex(selected.address) }} ·
        {{ Array.from(selected.bytes, octet).join(" ") }}
      </div>
    </div>
    <div v-if="ui.upper === 'Details'" class="scroll p-4">
      <div v-if="lesson" class="mb-5 leading-6">
        <p>{{ lesson.purpose }}</p>
        <p class="muted">Flags · {{ lesson.flags }}</p>
        <p class="mono accent">{{ lesson.example }}</p>
      </div>
      <p v-if="m.snap?.last" class="caption">Last executed</p>
      <div class="mono my-3">
        {{ m.snap?.last?.mnemonic }} {{ m.snap?.last?.operands }}
      </div>
      <template v-if="m.snap?.previous">
        <div v-for="(v, n) in m.snap.regs" :key="n" class="mono text-xs">
          <p v-if="v !== m.snap.previous[n]" class="mb-3">
            {{ n }} &nbsp;{{ hex(m.snap.previous[n], 16) }}<br /><span
              class="changed"
            >
              → {{ hex(v, 16) }}</span
            >
          </p>
        </div>
      </template>
      <p v-else class="muted">
        Step an instruction to compare register values.
      </p>
    </div>
  </template>
</template>
<style>
.disasm > div {
  display: grid;
  grid-template-columns: 33px 92px 1fr;
  align-items: start;
  padding: 7px 0;
  font-size: 12px;
  line-height: 20px;
  cursor: pointer;
}
.disasm button:not(.monaco-editor *) {
  color: var(--red);
  min-height: 20px;
}
.disasm .picked {
  outline: 1px solid var(--mint);
  outline-offset: -1px;
}
.disasm small {
  display: block;
  color: var(--muted);
  font-size: 11px;
}
.disasm b {
  color: var(--mint);
}
</style>
