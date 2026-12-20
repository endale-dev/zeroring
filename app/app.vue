<script setup lang="ts">
import "./assets/base.css";
import "./assets/responsive.css";
import Landing from "./Landing.vue";
const Playground = defineAsyncComponent(() => import("./Playground.vue"));
const path = window.location.pathname.replace(/\/$/, "");
const cpu = path === "/riscv" ? "RISC-V" : path === "/x86_64" ? "x86-64" : "";
useHead({
  title: cpu
    ? "ZeroRing · " + cpu + " Playground"
    : "ZeroRing · Assembly playground",
});
</script>
<template><Playground v-if="cpu" /><Landing v-else /></template>
<style>
main header .cpu-switch {
  font: 500 12px var(--code);
  min-height: 27px;
  color: var(--mint);
  padding: 0 6px;
}
main header .cpu-switch option {
  color: var(--text);
  background: var(--panel);
}
</style>
