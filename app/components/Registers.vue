<script setup lang="ts">
import { ChevronRight, Pencil } from "lucide-vue-next";
import { names, hex, type Register } from "../../engine/types";
import { aliases, format, parseRegister } from "../../engine/values";
const ui = useLayout(),
  o = ui.options,
  m = useMachine();
const open = ref<Register>();
function edit(name: Register) {
  if (!m.paused) return;
  const input = prompt(
    "Edit " + name + ". Changing CPU state can alter execution.",
    hex(m.snap!.regs[name], 16),
  );
  if (input !== null)
    try {
      m.send({ type: "register", name, value: parseRegister(input) });
    } catch (e) {
      ui.notify(String(e));
    }
}
</script>
<template>
  <div class="bar">
    <b>General purpose</b
    ><select
      v-model="o.format"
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
  <div v-if="m.snap" class="scroll regs mono">
    <div
      v-for="n in names"
      :key="n"
      :class="{ divider: ['RSI', 'R8', 'RIP'].includes(n) }"
    >
      <div
        class="reg"
        :class="{
          changed: m.snap.previous && m.snap.previous[n] !== m.snap.regs[n],
        }"
      >
        <button
          :disabled="!aliases(n).length"
          :title="'Inspect ' + n"
          @click="open = open === n ? undefined : n"
        >
          <ChevronRight :class="{ 'rotate-90': open === n }" />{{ n }}
        </button>
        <span
          :title="
            m.snap.previous ? 'Previous ' + hex(m.snap.previous[n], 16) : ''
          "
          @dblclick="edit(n)"
          >{{ format(m.snap.regs[n], o.format) }}</span
        >
        <button :disabled="!m.paused" :title="'Edit ' + n" @click="edit(n)">
          <Pencil />
        </button>
      </div>
      <div v-if="open === n" class="aliases">
        <div v-for="[label, bits, offset] in aliases(n)" :key="label">
          <span>{{ label }}</span
          ><code>{{
            format(m.snap.regs[n] >> BigInt(offset), o.format, bits)
          }}</code
          ><small>bits {{ offset + bits - 1 }}–{{ offset }}</small>
          <div
            :style="{
              width: (bits / 64) * 100 + '%',
              marginRight: (offset / 64) * 100 + '%',
            }"
          />
        </div>
      </div>
    </div>
  </div>
  <div v-else class="p-5 muted">
    {{
      m.status === "Assembling"
        ? "Loading CPU…"
        : "Assemble the file to inspect registers."
    }}
  </div>
</template>
<style>
.regs {
  padding: 5px 10px;
  font-size: 13px;
}
.reg {
  display: grid;
  grid-template-columns: 29% minmax(0, 1fr) 28px;
  min-height: clamp(25px, 3.5vh, 35px);
  align-items: center;
  border-radius: 3px;
}
.reg span {
  overflow-wrap: anywhere;
}
.reg button:not(.monaco-editor *) {
  justify-content: start;
  min-height: 24px;
  color: var(--blue);
  font-weight: 550;
}
.reg button svg {
  width: 13px;
  color: var(--muted);
}
.reg button:last-child {
  opacity: 0;
}
.reg:hover {
  background: var(--bar);
}
.reg:hover button:last-child,
.reg button:last-child:focus {
  opacity: 1;
}
.reg.changed {
  background: color-mix(in srgb, var(--amber) 9%, transparent);
}
.divider {
  border-top: 1px solid var(--edge);
  margin-top: 4px;
  padding-top: 4px;
}
.aliases {
  padding: 5px 12px 8px 30px;
  font-size: 12px;
  overflow-wrap: anywhere;
}
.aliases small {
  float: right;
  color: var(--muted);
}
.aliases span {
  color: var(--mint);
  display: inline-block;
  width: 23%;
}
.aliases div div {
  margin: 3px 0 6px auto;
  height: 3px;
  background: var(--mint);
}
.inspector select {
  min-height: 24px;
  font-size: 12px;
}
</style>
