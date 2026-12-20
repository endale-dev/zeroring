<script setup lang="ts">
const m = useMachine();
const flags: [string, number, string][] = [
  ["CF", 0, "Carry · unsigned carry or borrow. JB branches when set."],
  ["PF", 2, "Parity · even number of set bits in the low byte. JP tests it."],
  [
    "AF",
    4,
    "Auxiliary carry · carry between bit 3 and 4 in arithmetic. No direct conditional jump.",
  ],
  ["ZF", 6, "Zero · result equals zero. JE and JZ branch when set."],
  ["SF", 7, "Sign · high bit of the result. JS branches on a negative sign."],
  [
    "TF",
    8,
    "Trap · requests single-step exceptions. This sandbox has no exception handlers.",
  ],
  [
    "IF",
    9,
    "Interrupt enable · controls maskable interrupts. External interrupts are absent.",
  ],
  [
    "DF",
    10,
    "Direction · STD makes string operations decrement. CLD restores incrementing.",
  ],
  [
    "OF",
    11,
    "Overflow · signed result outside the destination range. JO branches when set.",
  ],
];
function bit(value: bigint, index: number) {
  return Number((value >> BigInt(index)) & 1n);
}
</script>
<template>
  <section v-if="m.snap" class="flags scroll" aria-label="CPU flags">
    <div
      v-for="[name, index, tip] in flags"
      :key="name"
      class="flag"
      :class="{
        set: bit(m.snap.regs.RFLAGS!, index),
        diff:
          m.snap.previous &&
          bit(m.snap.previous.RFLAGS!, index) !==
            bit(m.snap.regs.RFLAGS!, index),
      }"
    >
      <code>{{ name }}</code><strong class="mono">{{
        bit(m.snap.regs.RFLAGS!, index)
      }}</strong>
      <span>{{ tip }}</span>
    </div>
  </section>
  <p v-else class="p-4 muted">No active session</p>
</template>
<style>
.flag {
  display: grid;
  grid-template-columns: 26px 18px 1fr;
  font-size: 12px;
  line-height: 1.5;
  gap: 8px;
  align-items: baseline;
  padding: 9px 0;
  color: var(--muted);
}
.flag + .flag {
  border-top: 1px solid var(--edge);
}
.flag code,
.flag strong {
  color: var(--text);
  font-size: 13px;
}
.flag.set strong {
  color: var(--mint);
}
.flag.diff strong,
.flag.diff code {
  color: var(--amber);
}
</style>
