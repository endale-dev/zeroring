<script setup lang="ts">
import { ChevronRight, Pencil } from "lucide-vue-next";
import { names, hex, type Register } from "../../engine/types";
import { aliases, format, parseRegister } from "../../engine/values";
const ui = useLayout(),
  o = ui.options,
  m = useMachine();
const open = ref<Register>();
const expanded = ref<boolean>();
const compact = computed(
  () => !(expanded.value ?? (!m.tracing && ui.inspectAddress === undefined)),
);
const extended = names.slice(8, 16);
const visible = computed(() =>
  compact.value ? names.filter((n) => !extended.includes(n)) : names,
);
function splitValue(n: Register) {
  const value = format(m.snap!.regs[n]!, o.format) ?? "";
  const prefix =
    o.format === "Hex"
      ? (value.match(/^0x0*(?=.)/)?.[0] ?? "")
      : o.format === "Binary"
        ? (value.match(/^[0 ]*(?=.)/)?.[0] ?? "")
        : "";
  return { prefix, digits: value.slice(prefix.length) };
}

function edit(name: Register) {
  if (!m.paused) return;
  const input = prompt(
    "Edit " + name + ". Changing CPU state can alter execution.",
    hex(m.snap!.regs[name]!, 16),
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
  <div v-if="m.snap" class="scroll regs mono" :class="{ compact }">
    <div
      v-for="n in visible"
      :key="n"
      :class="{ divider: ['RSI', 'RIP'].includes(n) }"
    >
      <button
        v-if="n === (compact ? 'RIP' : 'R8')"
        class="extended"
        :aria-expanded="!compact"
        @click="expanded = compact"
      >
        <ChevronRight :class="{ 'rotate-90': !compact }" />R8–R15<span
          v-if="
            compact &&
            extended.some(
              (r) => m.snap?.previous && m.snap.previous[r] !== m.snap.regs[r],
            )
          "
          class="changed"
          >changed</span
        >
      </button>
      <div
        class="reg"
        :data-reg="n"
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
            m.snap.previous ? 'Previous ' + hex(m.snap.previous[n]!, 16) : ''
          "
          @dblclick="edit(n)"
          ><span class="zeros">{{ splitValue(n).prefix }}</span
          >{{ splitValue(n).digits }}</span
        >
        <button :disabled="!m.paused" :title="'Edit ' + n" @click="edit(n)">
          <Pencil />
        </button>
      </div>
      <div v-if="open === n" class="aliases">
        <div v-for="[label, bits, offset] in aliases(n)" :key="label">
          <span>{{ label }}</span><code>{{
            format(m.snap.regs[n]! >> BigInt(offset), o.format, bits)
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
    {{ m.status === "Assembling" ? "Assembling…" : "No active session" }}
  </div>
</template>
<style>
main .regs.compact .reg {
  min-height: clamp(22px, calc((100cqh - 205px) / 10), 39px);
}
.zeros {
  color: color-mix(in srgb, var(--muted) 78%, var(--panel));
  font-weight: 400;
}
.reg.changed .zeros {
  color: var(--muted);
}
main .regs .extended:not(.monaco-editor *) {
  font-size: 12px;
  min-height: 23px;
  justify-content: start;
  width: 100%;
}
.regs .extended svg {
  width: 13px;
  height: 13px;
}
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
main .inspector select {
  min-width: 62px;
  width: 88px;
  background: transparent;
  border: 0;
  color: var(--muted);
  min-height: 24px;
  font-size: 12px;
}
.inspector select option {
  background: var(--panel);
}
</style>
