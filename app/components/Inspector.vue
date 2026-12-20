<script setup lang="ts">
import { hex, names, octet } from "../../engine/types";
import { guide, rv, rvNames, pc, arm, armRegs } from "../target";
const tabs = rv ? ["Registers", "Details"] : ["Registers", "Flags", "Details"];
const ui = useLayout(),
  m = useMachine();
const choice = computed(() =>
  ui.inspectAddress === undefined
    ? undefined
    : m.instructions.get(ui.inspectAddress),
);
const selected = computed(() => choice.value ?? m.current);
const lesson = computed(() => guide[selected.value?.mnemonic ?? ""]);
const changes = computed(() => {
  const s = m.snap,
    before = s?.previous;
  if (!s || !before) return [];
  return (arm ? armRegs : rv ? [pc, ...rvNames] : names)
    .filter((n) => before[n] !== s.regs[n])
    .map((name) => ({
      name,
      before: hex(before[name]!),
      after: hex(s.regs[name]!),
    }));
});
const results = computed(() => changes.value.filter((c) => c.name !== pc));
</script>
<template>
  <div class="bar tabs">
    <button
      v-for="name in tabs"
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
  <RiscRegisters v-if="(arm || rv) && ui.upper === 'Registers'" /><Registers
    v-else-if="ui.upper === 'Registers'"
  />
  <Flags v-else-if="ui.upper === 'Flags'" />
  <div v-else class="scroll detail-view">
    <template v-if="selected">
      <div class="detail-heading">
        <span class="caption"
          >{{ choice ? "Selected" : "Current" }} instruction</span
        >
        <button v-if="choice" @click="ui.inspectAddress = undefined">
          Clear selection
        </button>
      </div>
      <code class="accent"
        >{{ selected.mnemonic }} {{ selected.operands }}</code
      >
      <p class="mono muted">
        {{ hex(selected.address) }} ·
        {{ Array.from(selected.bytes, octet).join(" ") }}
      </p>
      <template v-if="lesson">
        <p>{{ lesson.purpose }}</p>
        <p v-if="!rv" class="muted">Flags · {{ lesson.flags }}</p>
        <div>
          <span class="muted mr-2">Example</span
          ><code>{{ lesson.example }}</code>
        </div>
      </template>
    </template>
    <template v-if="m.snap?.last">
      <p class="caption mt-3">Last executed</p>
      <code class="changed"
        >{{ m.snap.last.mnemonic }} {{ m.snap.last.operands }}</code
      >
      <div v-for="c in changes" :key="c.name" class="mono delta">
        <strong>{{ c.name }}</strong>
        <span class="muted">{{ c.before }}</span> →
        <span class="changed">{{ c.after }}</span>
      </div>
    </template>
    <p v-if="!selected && !m.snap?.last" class="muted">
      No instruction selected
    </p>
  </div>
  <section
    v-if="selected && (m.tracing || choice) && ui.upper !== 'Details'"
    class="instruction"
  >
    <div class="flex items-baseline gap-3">
      <span class="caption">{{
        choice
          ? "Selected"
          : m.status === "Waiting"
            ? "Waiting"
            : m.status === "Error"
              ? "Fault"
              : "Next"
      }}</span>
      <code class="accent"
        >{{ selected.mnemonic }} {{ selected.operands }}</code
      >
      <button
        v-if="choice"
        class="ml-auto"
        @click="ui.inspectAddress = undefined"
      >
        Clear selection
      </button>
    </div>
    <p v-if="lesson">
      {{ rv ? lesson.purpose.split(":")[0]?.trim() : lesson.purpose }}
    </p>
    <p v-else class="mono muted">
      {{ hex(selected.address) }} ·
      {{ Array.from(selected.bytes, octet).join(" ") }}
    </p>
    <div v-if="!choice && m.snap?.last && results.length" class="last-change">
      <span class="caption">Last</span>
      <code class="muted"
        >{{ m.snap.last.mnemonic }} {{ m.snap.last.operands }}</code
      >
      <code v-for="c in results" :key="c.name" class="changed"
        >{{ c.name }} ← {{ c.after }}</code
      >
    </div>
  </section>
</template>
<style>
.instruction,
.detail-view {
  padding: 12px 16px;
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.instruction {
  border-top: 1px solid var(--edge);
  max-height: 39%;
  overflow: auto;
  flex: none;
}
.instruction p {
  margin-top: 5px;
}
.instruction code,
.detail-view code {
  font-size: 13px;
}
.last-change {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 3px 11px;
  margin-top: 6px;
}
.last-change code {
  font-size: 12px;
}
.detail-view > * {
  display: block;
  margin-bottom: 7px;
}
.detail-view .delta {
  padding: 6px 0;
  border-top: 1px solid var(--edge);
}
.detail-view .delta strong {
  display: inline-block;
  min-width: 8ch;
}
.detail-view .detail-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
