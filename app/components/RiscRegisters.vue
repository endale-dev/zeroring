<script setup lang="ts">
import { Pencil } from "lucide-vue-next";
import { rvNames, armRegs, arm, bits } from "../target";
import { format, parseRegister } from "../../engine/values";
import { hex } from "../../engine/types";
const m = useMachine(),
  ui = useLayout();
const rows = computed(() => {
  const s = m.snap;
  if (!s) return [];
  return (arm ? armRegs : ["PC", ...rvNames]).map((name, i) => {
    const value = s.regs[name]!,
      formatted = format(value, ui.options.format, bits) ?? "";
    const prefix =
      ui.options.format === "Hex"
        ? (formatted.match(/^0x0*(?=.)/)?.[0] ?? "")
        : "";
    return {
      name,
      index: i - 1,
      editable: arm ? !["CPSR", "NZCV", "PC"].includes(name) : i > 1,
      value,
      prefix,
      digits: formatted.slice(prefix.length),
      changed: s.previous && s.previous[name] !== value,
    };
  });
});
function edit({ name, index, value, editable }: (typeof rows.value)[number]) {
  if (!m.paused || !editable) return;
  const text = prompt("Edit " + name, hex(value, bits / 4));
  if (text === null) return;
  try {
    const parsed = parseRegister(text);
    m.send(
      arm
        ? { type: "arm-register", name, value: parsed }
        : { type: "rv-register", index, value: parsed },
    );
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
      class="reg"
      :data-reg="r.name"
      :class="{
        changed: r.changed,
        'rv-reg': !arm,
        'arm-reg': !!arm,
        divider: arm
          ? ['SP', 'R8', 'X8', 'X16', 'X24'].includes(r.name)
          : [1, 5, 8, 10, 18, 28].includes(r.index),
      }"
    >
      <div class="flex items-center gap-2">
        <small v-if="!arm" class="muted">{{
          r.index < 0 ? "" : "x" + r.index
        }}</small><b>{{ r.name.toLowerCase() }}</b>
      </div>
      <span @dblclick="edit(r)"
        ><span class="zeros">{{ r.prefix }}</span
        >{{ r.digits }}</span
      >
      <button
        v-if="r.editable"
        :disabled="!m.paused"
        :title="'Edit ' + r.name"
        @click="edit(r)"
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
.arm-reg b {
  padding-left: 15px;
}
.arm-reg b,
.rv-reg b {
  color: var(--blue);
  font-weight: 550;
}
</style>
