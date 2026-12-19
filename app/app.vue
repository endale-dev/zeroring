<script setup lang="ts">
import "./assets/base.css";
import {
  FileCode2,
  Cpu,
  CircleCheck,
  Settings,
  BookOpen,
  LibraryBig,
  ChevronDown,
} from "lucide-vue-next";
import { hex } from "../engine/types";
const project = useProject(),
  m = useMachine(),
  ui = useLayout(),
  o = ui.options;
import { useShortcuts } from "./shortcuts";
useShortcuts();
onMounted(() => m.assemble());
onBeforeUnmount(() => m.stop());
</script>
<template>
  <Workspace>
    <template #tools
      ><button @click="ui.toggle('Examples')">Examples <ChevronDown /></button
      ><Controls
    /></template>
    <template #rail
      ><button title="Examples" @click="ui.toggle('Examples')">
        <LibraryBig />
      </button>
      <button title="Instruction reference" @click="ui.toggle('Reference')">
        <BookOpen />
      </button>
      <button title="Settings" class="mt-auto" @click="ui.toggle('Settings')">
        <Settings /></button
    ></template>
    <template #drawer
      ><Preferences v-if="ui.side === 'Settings'" /><Library v-else
    /></template>
    <div class="bar tabs">
      <button
        v-for="f in project.files"
        :key="f.id"
        :class="{ selected: f.id === project.active }"
        @click="project.active = f.id"
      >
        <FileCode2 />{{ f.name }}
      </button>
    </div>
    <SourceEditor />
    <template #inspector><Inspector /></template>
    <template #bottom><Output /></template>
    <template #status>
      <span
        class="accent flex items-center gap-2"
        :class="{ error: m.status === 'Error' }"
        ><CircleCheck />{{ m.status }}</span
      >
      <span class="flex items-center gap-2"><Cpu />x86-64</span>
      <span class="mono">RIP {{ m.snap ? hex(m.snap.regs.RIP, 8) : "—" }}</span>
      <span>Line {{ project.current ?? "—" }}</span>
      <span>{{ m.snap?.count ?? 0 }} instructions</span>
      <span v-if="m.program"
        >{{
          m.program.regions.reduce((sum, r) => sum + r.mapped, 0) / 1024
        }}
        KiB mapped</span
      >
      <span class="ml-auto"
        >Ln {{ project.line }}, Col {{ project.column }}</span
      ><span>NASM</span><span>{{ o.format }}</span>
    </template>
  </Workspace>
</template>
