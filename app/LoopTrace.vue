<script setup lang="ts">
import {
  ArrowUpRight,
  FileCode2,
  ChevronLeft,
  RotateCcw,
  StepForward,
} from "lucide-vue-next";
import { cpus } from "./cpus";

// Recorded states of this fixed example, checked against the real debuggers in Chrome.
// Each tuple gives the next source line, running total and counter.
const frames = [
  [1, 0, 0],
  [2, 0, 0],
  [4, 0, 3],
  [5, 3, 3],
  [6, 3, 2],
  [4, 3, 2],
  [5, 5, 2],
  [6, 5, 1],
  [4, 5, 1],
  [5, 6, 1],
  [6, 6, 0],
  [0, 6, 0],
] as const;
const cursor = ref(2);
const frame = computed(() => frames[cursor.value]!);
const last = frames.length - 1;
const selected = ref(0);
const cpu = computed(() => cpus[selected.value]!);
const lines = computed(() =>
  cpu.value.source
    .split("\n")
    .map((line) => line.split(/(\s+|,)/).filter(Boolean)),
);
</script>
<template>
  <section class="trace" aria-label="Example execution trace">
    <div class="file">
      <FileCode2 :size="16" />sum.asm
      <select v-model="selected" aria-label="Example CPU">
        <option v-for="(c, i) in cpus" :key="c.path" :value="i">
          {{ c.name }}
        </option>
      </select>
    </div>
    <div class="source">
      <code
        v-for="(line, i) in lines"
        :key="i"
        :class="{ next: i + 1 === frame[0] }"
        ><span class="number" aria-hidden="true">{{ i + 1 }}</span
        ><span
          v-for="(token, j) in line"
          :key="j"
          :class="{
            op: j === 1,
            literal: /^#?-?\d/.test(token),
            label: token.startsWith('again'),
          }"
          >{{ token }}</span
        ></code
      >
    </div>
    <div class="values" aria-live="polite">
      <div v-for="(reg, i) in cpu.registers" :key="reg">
        <b>{{ reg }}</b><span class="bits" aria-hidden="true"
          ><i
            v-for="bit in 8"
            :key="bit"
            :class="{ on: frame[i + 1]! & (1 << (8 - bit)) }"
        /></span>
        <strong>{{ frame[i + 1] }}</strong><span>{{
          i ? "counter" : "sum"
        }}</span>
      </div>
      <span class="sr-only">{{
        frame[0] ? "Next line " + frame[0] : "Finished"
      }}</span>
    </div>
    <div class="transport">
      <button
        title="Restart example"
        aria-label="Restart example"
        @click="cursor = 0"
      >
        <RotateCcw />
      </button>
      <button aria-label="Previous step" :disabled="!cursor" @click="cursor--">
        <ChevronLeft />
      </button>
      <button class="step" @click="cursor = cursor === last ? 0 : cursor + 1">
        <StepForward />{{ cursor === last ? "Reset" : "Step" }}
      </button>
      <a :href="cpu.path + '#sum'"
        >Open in editor <ArrowUpRight :size="15"
      /></a>
    </div>
  </section>
</template>
<style scoped>
.trace {
  background: var(--editor);
  border: 1px solid var(--rule);
  border-radius: 7px;
  overflow: hidden;
}
.file,
.transport,
.values div,
.transport a {
  display: flex;
  align-items: center;
}
.file,
.transport {
  padding: 0 18px;
  gap: 9px;
}
.file {
  height: 49px;
  font: 500 13px var(--code);
  border-bottom: 1px solid var(--edge);
}
.file svg {
  color: var(--mint);
}
.file select {
  margin-left: auto;
  background: transparent;
  border: none;
  min-height: 32px;
  font-size: 12px;
}
.file option {
  background: var(--editor);
  color: var(--text);
}
.source {
  padding: 19px 0;
  background: var(--base);
}
.source code {
  display: block;
  white-space: pre;
  font: 14px/1.95 var(--code);
}
.number {
  display: inline-block;
  width: 43px;
  margin-right: 15px;
  color: var(--muted);
  text-align: right;
  position: relative;
}
.next {
  background: var(--tint);
  box-shadow: inset 3px 0 var(--mint);
}
.next .number {
  color: var(--mint);
}
.next .number::before {
  position: absolute;
  content: "";
  left: 15px;
  top: 10px;
  border-left: 5px solid currentColor;
  border-block: 4px solid transparent;
}
.op {
  color: var(--blue);
}
.literal {
  color: var(--amber);
}
.label {
  color: var(--mint);
}
.values {
  padding: 12px 22px;
  border-block: 1px solid var(--edge);
}
.values div {
  gap: 18px;
  font: 13px/2 var(--code);
}
.values b {
  width: 4ch;
  font-weight: 500;
}
.values strong {
  color: var(--mint);
}
.values div > span:last-child {
  color: var(--muted);
  font-size: 12px;
  margin-left: auto;
}
.bits {
  display: flex;
  gap: 4px;
}
.bits i {
  height: 10px;
  width: 10px;
  background: var(--edge);
  border-radius: 1px;
}
.bits i.on {
  background: var(--mint);
}
.transport {
  height: 58px;
  gap: 3px;
  padding-left: 10px;
}
.transport a {
  gap: 5px;
  margin-left: auto;
  font-size: 13px;
  font-weight: 500;
}
.transport a:hover {
  color: var(--mint);
}
.trace .transport .step {
  background: var(--mint);
  color: var(--base);
  font-weight: 620;
  margin-left: 6px;
  padding-inline: 12px;
}
.trace .transport .step:hover {
  filter: brightness(1.1);
}
@media (max-width: 480px) {
  .source code {
    font-size: 13px;
  }
  .number {
    width: 34px;
    margin-right: 8px;
  }
  .next .number::before {
    left: 10px;
  }
  .values div {
    gap: 9px;
  }
  .transport {
    padding-inline: 5px 10px;
    gap: 0;
  }
  .transport a {
    font-size: 12px;
  }
  .trace .transport .step {
    margin-left: 0;
    padding-inline: 7px;
  }
}
</style>
