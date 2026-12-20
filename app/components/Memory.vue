<script setup lang="ts">
import { rv, pc, sp, rvNames } from "../target";
import { hex, octet, regionFor, type Register } from "../../engine/types";
const m = useMachine(),
  ui = useLayout();
const query = ref(""),
  search = ref(""),
  group = ref(1),
  follow = ref(""),
  selected = ref(0),
  end = ref(0),
  box = ref<HTMLElement>();
const region = computed(() =>
  m.snap && m.program
    ? regionFor(m.program.regions, m.snap.address)
    : undefined,
);
const rows = computed(() => {
  const s = m.snap;
  if (!s) return [];
  return Array.from({ length: s.memory.length / 16 }, (_, i) => {
    const bytes = Array.from(s.memory.slice(i * 16, i * 16 + 16));
    return {
      address: s.address + i * 16,
      bytes,
      ascii: bytes
        .map((c) => (c >= 32 && c < 127 ? String.fromCharCode(c) : "·"))
        .join(""),
    };
  });
});
let pending: { window: number; top: number } | undefined;
watch(
  () => m.snap,
  (s) => {
    if (!s || !pending || s.address !== pending.window || !box.value) return;
    box.value.scrollTop = pending.top;
    pending = undefined;
  },
  { flush: "post" },
);
function move(address: number) {
  const r = regionFor(m.program!.regions, address);
  if (!r) return ui.notify("Unmapped address");
  const aligned = address - (address % 16);
  selected.value = end.value = address;
  pending = {
    window: Math.max(r.start, aligned - 256),
    top: Math.max(0, ((aligned - r.start) / 16) * 25 - 25),
  };
  m.send({ type: "memory", address: pending.window });
}
function jump() {
  const q = query.value.trim();
  const name =
    rv && /^x\d+$/i.test(q) ? rvNames[Number(q.slice(1))] : q.toUpperCase();
  const reg = name ? m.snap!.regs[name] : undefined;
  move(m.program!.symbols[q] ?? Number(reg ?? q));
}
watch(
  () => [follow.value, m.snap?.regs[pc], m.snap?.regs[sp]],
  ([name], [old, rip, rsp]) => {
    if (
      name &&
      m.snap &&
      (name !== old ||
        m.snap.regs[name as Register] !== (name === sp ? rsp : rip))
    )
      move(Number(m.snap.regs[name as Register]));
  },
);
function scroll() {
  if (pending || !box.value || !region.value || !m.snap) return;
  const r = region.value;
  const first = r.start + 16 * Math.floor(box.value.scrollTop / 25);
  if (
    first < m.snap.address ||
    (first + 512 > m.snap.address + m.snap.memory.length &&
      m.snap.memory.length === 1024)
  ) {
    const address = Math.max(r.start, first - 256);
    if (address !== m.snap.address) m.send({ type: "memory", address });
  }
}
function edit(address: number, b: number) {
  if (!m.paused || region.value?.name === ".text")
    return ui.notify("Pause and choose writable memory.");
  const s = prompt("Replace byte at " + hex(address) + " (hex)", octet(b));
  if (s === null) return;
  if (!/^[\da-f]{2}$/i.test(s)) return ui.notify("Enter two hex digits.");
  m.send({ type: "memory", address, value: parseInt(s, 16) });
}
function find() {
  const s = search.value.replace(/\s/g, "");
  if (!/^(?:[0-9a-f]{2}){1,64}$/i.test(s))
    return ui.notify("Search for 1 to 64 hex bytes.");
  m.send({
    type: "search",
    bytes: s.match(/../g)!.map((x) => parseInt(x, 16)),
  });
}
watch(
  () => m.found,
  (v) => {
    if (v) move(v.address);
  },
);
function changed(a: number, b: number) {
  const old = m.prior;
  if (!old) return false;
  const v = old.memory[a - old.address];
  return v !== undefined && v !== b;
}
const offset = computed(() =>
  m.snap ? ((m.snap.address - (region.value?.start || 0)) / 16) * 25 : 0,
);
onMounted(() => {
  if (m.found) move(m.found.address);
  else if (box.value) box.value.scrollTop = offset.value;
});
</script>
<template>
  <template v-if="m.snap && region">
    <div class="bar memtools">
      <select
        aria-label="Region"
        :value="region.start"
        @change="move(Number(($event.target as HTMLSelectElement).value))"
      >
        <option v-for="r in m.program?.regions" :key="r.name" :value="r.start">
          {{ r.name }} {{ hex(r.start) }}–{{ hex(r.start + r.mapped - 1) }}
        </option>
      </select>
      <input
        v-model="query"
        :placeholder="'Address, ' + sp + ', symbol'"
        @keydown.enter="jump"
      /><button @click="jump">Go</button>
      <select v-model="follow" aria-label="Follow">
        <option value="">Follow…</option>
        <option>{{ pc }}</option>
        <option>{{ sp }}</option>
      </select>
      <select v-model.number="group" aria-label="Grouping">
        <option
          v-for="(label, i) in ['Byte', 'Word', 'Dword', 'Qword']"
          :key="label"
          :value="2 ** i"
        >
          {{ label }}
        </option>
      </select>
      <input
        v-model="search"
        placeholder="Hex bytes"
        @keydown.enter="find"
      /><button @click="find">Find</button>
    </div>
    <div ref="box" class="scroll mono" @scroll="scroll">
      <div :style="{ height: (region.mapped / 16) * 25 + 'px' }">
        <div :style="{ transform: 'translateY(' + offset + 'px)' }">
          <div v-for="r in rows" :key="r.address" class="memrow">
            <span class="muted">{{ hex(r.address, 8) }}</span>
            <button
              v-for="(b, i) in r.bytes"
              :key="i"
              :class="{
                changed: changed(r.address + i, b),
                active:
                  r.address + i >= Math.min(selected, end) &&
                  r.address + i <= Math.max(selected, end),
              }"
              :style="{ marginLeft: i % group === 0 ? '5px' : '0' }"
              :title="
                hex(r.address + i) + ' · ' + b + ' · Double-click to edit'
              "
              @click="
                if (!$event.shiftKey) selected = r.address + i;
                end = r.address + i;
              "
              @dblclick="edit(r.address + i, b)"
            >
              {{ octet(b) }}
            </button>
            <pre class="accent">{{ r.ascii }}</pre>
          </div>
        </div>
      </div>
    </div>
    <div class="px-4 py-1 muted text-xs">
      Little-endian · low byte first
      <span
        v-if="
          selected >= m.snap.address &&
          selected < m.snap.address + m.snap.memory.length
        "
        class="mono accent"
        >{{
          Array.from(
            m.snap.memory.slice(
              selected - m.snap.address,
              selected - m.snap.address + group,
            ),
            octet,
          ).join(" ")
        }}
        → 0x{{
          Array.from(
            m.snap.memory.slice(
              selected - m.snap.address,
              selected - m.snap.address + group,
            ),
            octet,
          )
            .reverse()
            .join("")
        }}</span
      >
      · Shift-click to select a range
    </div>
  </template>
  <p v-else class="p-4 muted">Assemble a file to map its memory.</p>
</template>
<style>
.memtools > * {
  flex: none;
  font-size: 11px;
}
.memtools input {
  width: 130px;
}
.memtools input:last-of-type {
  width: 84px;
}
.memrow {
  display: flex;
  align-items: center;
  height: 25px;
  gap: 2px;
  font-size: 12px;
  padding: 0 15px;
  min-width: 680px;
}
.memrow span {
  margin-right: 14px;
}
.memrow pre {
  margin-left: 14px;
}
.memrow button:not(.monaco-editor *) {
  padding: 0 3px;
  min-height: 22px;
  color: var(--text);
  border-radius: 2px;
}
.memrow button.changed:not(.monaco-editor *) {
  color: var(--amber);
  background: #e8b86d19;
}
</style>
