<script setup lang="ts">
import { Pencil } from "lucide-vue-next";
import { rvNames } from "../target";
import { format, parseRegister } from "../../engine/values";
import { hex } from "../../engine/types";
const m = useMachine(),
  ui = useLayout();
const rows = computed(() => {
  const s = m.snap;
  if (!s) return [];
  return ["PC", ...rvNames].map((name, i) => {
    const value = s.regs[name]!,
      formatted = format(value, ui.options.format) ?? "";
    const prefix =
      ui.options.format === "Hex"
        ? (formatted.match(/^0x0*(?=.)/)?.[0] ?? "")
        : "";
    return {
      name,
      index: i - 1,
      value,
      prefix,
      digits: formatted.slice(prefix.length),
      changed: s.previous && s.previous[name] !== value,
    };
  });
});
function edit(index: number, value: bigint) {
  if (!m.paused || index < 1) return;
  const text = prompt("Edit " + rvNames[index], hex(value, 16));
  if (text === null) return;
  try {
    m.send({ type: "rv-register", index, value: parseRegister(text) });
  } catch (e) {
    ui.notify(String(e));
  }
}
</script>
<template>
  <div v-if="m.snap" class="scroll regs mono">
    <div
      v-for="r in rows"
      :key="r.name"
      class="reg rv-reg"
      :class="{
        changed: r.changed,
        divider: [1, 5, 8, 10, 18, 28].includes(r.index),
      }"
    >
      <div class="flex items-center gap-2">
        <small class="muted">{{ r.index < 0 ? "" : "x" + r.index }}</small><b>{{
          r.name.toLowerCase()
        }}</b>
      </div>
      <span @dblclick="edit(r.index, r.value)"
        ><span class="zeros">{{ r.prefix }}</span
        >{{ r.digits }}</span
      >
      <button
        v-if="r.index > 0"
        :disabled="!m.paused"
        :title="'Edit ' + r.name"
        @click="edit(r.index, r.value)"
      >
        <Pencil />
      </button>
    </div>
  </div>
  <p v-else class="p-4 muted">
    {{ m.status === "Assembling" ? "Assembling…" : "No active session" }}
  </p>
</template>
<style>
.rv-reg small {
  width: 3ch;
  text-align: right;
}
.rv-reg b {
  color: var(--blue);
  font-weight: 550;
}
</style>
