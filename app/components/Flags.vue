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
  <section v-if="m.snap" class="flags">
    <div class="caption flex items-center justify-between">
      CPU flags <span class="mono">RFLAGS</span>
    </div>
    <div class="flex justify-between gap-1 mt-3">
      <div
        v-for="[name, index, tip] in flags"
        :key="name"
        class="flag mono"
        tabindex="0"
        :title="tip"
        :class="{
          set: bit(m.snap.regs.RFLAGS, index),
          diff:
            m.snap.previous &&
            bit(m.snap.previous.RFLAGS, index) !==
              bit(m.snap.regs.RFLAGS, index),
        }"
      >
        <span>{{ name }}</span><strong>{{
          bit(m.snap.regs.RFLAGS, index)
        }}</strong>
      </div>
    </div>
  </section>
</template>
<style>
.flags {
  padding: 14px 18px 17px;
  border-top: 1px solid var(--edge);
  background: var(--panel);
}
.flag {
  min-width: 0;
  flex: 1;
  max-width: 44px;
  text-align: center;
  font-size: 11px;
  color: var(--muted);
  cursor: help;
}
.flag strong {
  display: block;
  padding: 5px 0;
  border-radius: 4px;
  border: 1px solid var(--edge);
  background: var(--editor);
  margin-top: 5px;
  font-size: 13px;
  font-weight: 500;
}
.flag.set strong {
  color: var(--mint);
  background: var(--tint);
  border-color: var(--mint);
}
.flag.diff strong {
  color: var(--amber);
  border-color: var(--amber);
}
</style>
