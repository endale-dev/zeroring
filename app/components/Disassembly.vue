<script setup lang="ts">
import { hex, octet, type Instruction } from "../../engine/types";
const ui = useLayout(),
  m = useMachine(),
  p = useProject();
const list = ref<HTMLElement>();
function follow() {
  if (m.tracing)
    list.value?.querySelector(".here")?.scrollIntoView({ block: "nearest" });
}
onMounted(follow);
watch(
  [() => m.current, () => m.tracing, () => ui.mobile, () => ui.showOutput],
  follow,
  { flush: "post" },
);
function choose(i: Instruction) {
  ui.inspectAddress = i.address;
  if (!ui.showInspector) ui.debugInspector = true;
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
  <div ref="list" class="scroll disasm mono">
    <p v-if="!m.program" class="p-4 muted">Assemble to see instructions.</p>
    <div
      v-for="i in m.program?.instructions"
      :key="i.address"
      :class="{
        here: m.tracing && m.current === i,
        picked: ui.inspectAddress === i.address,
        'just-ran':
          m.tracing && m.current !== i && m.snap?.last?.address === i.address,
        recent:
          m.current !== i &&
          m.snap?.last?.address !== i.address &&
          m.recent.has(i.address),
      }"
    >
      <button
        class="break-toggle"
        :title="'Toggle breakpoint at ' + hex(i.address)"
        @click="toggle(i)"
      >
        {{ m.breaks.includes(i.address) ? "●" : "○" }}
      </button>
      <button class="decoded" @click="choose(i)">
        <span class="muted">{{ hex(i.address, 8) }}</span>
        <span
          ><b class="accent">{{ i.mnemonic }}</b> {{ i.operands }}</span
        >
        <span class="bytes muted">{{
          Array.from(i.bytes, octet).join(" ")
        }}</span>
        <span v-if="i.line" class="muted source-line">Line {{ i.line }}</span>
      </button>
    </div>
  </div>
</template>
<style>
.disasm > div {
  display: flex;
  align-items: stretch;
  font-size: 13px;
}
.disasm button.break-toggle:not(.monaco-editor *) {
  color: var(--red);
  width: 38px;
  flex: none;
}
.disasm .picked {
  outline: 1px solid var(--mint);
  outline-offset: -1px;
}
.disasm button.decoded:not(.monaco-editor *) {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr) minmax(0, 1fr) 76px;
  flex: 1;
  justify-content: start;
  text-align: left;
  white-space: normal;
  overflow-wrap: anywhere;
  color: var(--text);
  font-weight: 400;
  line-height: 1.65;
  min-width: 0;
}
.disasm .bytes,
.disasm .source-line {
  font-size: 12px;
}
@media (max-width: 760px) {
  .disasm button.decoded:not(.monaco-editor *) {
    grid-template-columns: 85px minmax(0, 1fr);
    font-size: 12px;
    padding: 6px 0;
    gap: 0 4px;
  }
  .disasm .bytes {
    grid-column: 2;
  }
  .disasm .source-line {
    grid-column: 1;
    grid-row: 2;
  }
}
</style>
