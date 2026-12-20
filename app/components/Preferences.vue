<script setup lang="ts">
const o = useLayout().options;
</script>
<template>
  <div class="preferences p-4">
    <label
      >Font size
      <input v-model.number="o.font" type="range" min="11" max="23" />{{
        o.font
      }}</label
    >
    <label
      >Activity bar <input v-model="o.activityBar" type="checkbox"
    /></label>
    <label>Minimap <input v-model="o.minimap" type="checkbox" /></label>
    <label>Light mode <input v-model="o.light" type="checkbox" /></label>
    <label
      >Instruction limit
      <input v-model.number="o.maxSteps" type="number" min="1" max="10000000"
    /></label>
    <label
      >Time limit (ms)
      <input v-model.number="o.maxTime" type="number" min="100" max="600000"
    /></label>
    <label
      >Scrollback
      <input v-model.number="o.scrollback" type="number" min="10" max="10000"
    /></label>
    <button
      @click="
        Object.assign(o, { height: 29, width: 32, bottom: true, right: true })
      "
    >
      Restore panel layout
    </button>
    <div class="caption mt-6 mb-3">Keyboard shortcuts</div>
    <div
      v-for="[key, label] in [
        ['Ctrl Enter', 'Assemble and run'],
        ['F4', 'Run to cursor'],
        ['F5', 'Run / Pause / Continue'],
        ['Shift F5', 'Stop'],
        ['F9', 'Breakpoint'],
        ['F10', 'Step over'],
        ['F11', 'Step into'],
        ['Ctrl F', 'Find'],
        ['Ctrl S', 'Save'],
      ]"
      :key="key"
      class="flex justify-between mb-2 muted"
    >
      <span>{{ label }}</span><kbd class="mono">{{ key }}</kbd>
    </div>
    <a
      href="/runtime/THIRD-PARTY.txt"
      target="_blank"
      rel="noopener"
      class="accent inline-block mt-5"
      >Third-party notices</a
    >
  </div>
</template>
<style>
.preferences label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.preferences input {
  width: 96px;
  accent-color: var(--mint);
}
.preferences input[type="checkbox"] {
  width: 16px;
}
</style>
