<script setup lang="ts">
import { sp, fp } from "../target";
import { hex } from "../../engine/types";
const m = useMachine(),
  ui = useLayout();
const rows = computed(() => {
  const s = m.snap,
    old = m.prior;
  if (!s) return [];
  const view = new DataView(
    s.stack.buffer,
    s.stack.byteOffset,
    s.stack.byteLength,
  );
  return Array.from({ length: s.stack.length / 8 }, (_, i) => {
    const address = s.stackBase + i * 8,
      value = view.getBigUint64(i * 8, true);
    const offset = old ? address - old.stackBase : -1;
    const changed =
      old &&
      offset >= 0 &&
      offset <= old.stack.length - 8 &&
      new DataView(old.stack.buffer).getBigUint64(offset, true) !== value;
    const call = s.last;
    const returnedTo =
      call?.mnemonic === "call" &&
      BigInt(address) === s.regs[sp] &&
      value === BigInt(call.address + call.bytes.length);
    return { address, value, changed, returnedTo };
  });
});
function show(address: number) {
  m.found = { address };
  ui.bottom("Memory");
}
watch(
  () => m.snap?.regs[sp],
  async () => {
    await nextTick();
    document.querySelector(".stack .sp")?.scrollIntoView({ block: "center" });
  },
  { immediate: true },
);
</script>
<template>
  <div class="scroll stack mono">
    <div class="bar sticky top-0 muted">
      ↑ Grows toward lower addresses · Address / Qword / Signed / Unsigned
    </div>
    <div
      v-for="r in rows"
      :key="r.address"
      class="stackrow"
      :class="{
        sp: BigInt(r.address) === m.snap?.regs[sp],
        changed: r.changed,
      }"
    >
      <span
        >{{ BigInt(r.address) === m.snap?.regs[sp] ? sp + " →" : ""
        }}{{ BigInt(r.address) === m.snap?.regs[fp] ? fp + " →" : "" }}</span
      >
      <button @click="show(r.address)">{{ hex(r.address, 8) }}</button>
      <button title="Follow value" @click="show(Number(r.value))">
        {{ hex(r.value, 16) }}
      </button>
      <span>{{ BigInt.asIntN(64, r.value) }}</span><span>{{ r.value }}</span
      ><span v-if="r.returnedTo" class="accent">Return address</span>
    </div>
  </div>
</template>
<style>
.stackrow {
  display: grid;
  align-items: center;
  grid-template-columns: 75px 120px 180px 170px 170px auto;
  font-size: 12px;
  min-width: max-content;
  padding: 0 12px;
}
.stackrow.sp {
  background: var(--tint);
  color: var(--mint);
}
.stackrow button:not(.monaco-editor *) {
  color: inherit;
  justify-content: start;
}
.stack .bar {
  height: 26px;
  font-size: 11px;
}
</style>
