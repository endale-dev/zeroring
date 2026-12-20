<script setup lang="ts">
import { sp, fp, bits } from "../target";
import { hex } from "../../engine/types";
const m = useMachine(),
  ui = useLayout();
const width = bits / 8;
function word(view: DataView, offset: number) {
  return bits === 32
    ? BigInt(view.getUint32(offset, true))
    : view.getBigUint64(offset, true);
}
const rows = computed(() => {
  const s = m.snap,
    old = m.prior;
  if (!s) return [];
  const view = new DataView(
    s.stack.buffer,
    s.stack.byteOffset,
    s.stack.byteLength,
  );
  return Array.from({ length: s.stack.length / width }, (_, i) => {
    const address = s.stackBase + i * width,
      value = word(view, i * width);
    const offset = old ? address - old.stackBase : -1;
    const changed =
      old &&
      offset >= 0 &&
      offset <= old.stack.length - width &&
      word(new DataView(old.stack.buffer), offset) !== value;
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
      ↑ Grows toward lower addresses · Address /
      {{ bits === 32 ? "Dword" : "Qword" }} / Signed / Unsigned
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
        {{ hex(r.value, bits / 4) }}
      </button>
      <span>{{ BigInt.asIntN(bits, r.value) }}</span><span>{{ r.value }}</span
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
