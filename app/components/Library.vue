<script setup lang="ts">
import { armExamples } from "../../examples/arm";
import { rvExamples } from "../../examples/riscv";
import { examples as x86Examples } from "../../examples/library";
import { guide, rv, arm, path } from "../target";
const examples = arm ? armExamples(arm) : rv ? rvExamples : x86Examples;
const ui = useLayout(),
  p = useProject(),
  query = ref(""),
  selected = ref("mov");
const lesson = computed(() => guide[selected.value]);
watch(
  () => p.word,
  (word) => {
    if (guide[word]) selected.value = word;
  },
  { immediate: true },
);
const matches = (s: string) =>
  s.toLowerCase().includes(query.value.toLowerCase());
function open(name: string, source: string) {
  p.open(name.toLowerCase().replaceAll(" ", "-") + ".asm", source);
  ui.side = "";
  ui.mobile = "Editor";
}
</script>
<template>
  <div class="library scroll p-3">
    <input v-model="query" class="w-full mb-3" placeholder="Search…" />
    <template v-if="ui.side === 'Examples'">
      <a class="accent" :href="'/examples#' + path.slice(1)"
        >Walk through a loop →</a
      >
      <section
        v-for="level in ['Beginner', 'Intermediate', 'Advanced']"
        :key="level"
      >
        <h3 class="caption my-3">{{ level }}</h3>
        <button
          v-for="e in examples.filter(
            (e) => e.level === level && matches(e.title),
          )"
          :key="e.title"
          :title="e.goal"
          @click="open(e.title, e.source)"
        >
          {{ e.title }}<small>{{ e.expected }}</small>
        </button>
      </section>
    </template>
    <template v-else>
      <div v-if="lesson" class="lesson">
        <code class="accent"
          >{{ lesson.name.toUpperCase() }} {{ lesson.forms }}</code
        >
        <p>{{ lesson.purpose }}</p>
        <code class="changed">{{ lesson.example }}</code>
        <p v-if="!rv"><b>Flags</b> · {{ lesson.flags }}</p>
        <p class="muted">{{ lesson.mistake }}</p>
      </div>
      <div class="grid grid-cols-3 mt-4 mono">
        <button
          v-for="name in Object.keys(guide).filter(matches)"
          :key="name"
          :class="{ active: selected === name }"
          @click="selected = name"
        >
          {{ name.toUpperCase() }}
        </button>
      </div>
    </template>
  </div>
</template>
<style>
.library section button:not(.monaco-editor *) {
  flex-direction: column;
  align-items: start;
  gap: 3px;
  padding: 8px;
  width: 100%;
  color: var(--text);
  white-space: normal;
  text-align: left;
}
.library small {
  color: var(--muted);
  font-family: var(--code);
}
.lesson p {
  line-height: 1.6;
  margin: 10px 0;
}
</style>
