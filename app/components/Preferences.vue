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
