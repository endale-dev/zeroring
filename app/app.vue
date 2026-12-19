<script setup lang="ts">
import "./assets/base.css";
import { FileCode2 } from "lucide-vue-next";
const project = useProject();
</script>
<template>
  <Workspace>
    <div class="bar"><FileCode2 class="accent" />{{ project.file.name }}</div>
    <SourceEditor />
    <template #status
      >NASM
      <span>Ln {{ project.line }}, Col {{ project.column }}</span></template
    >
  </Workspace>
</template>
