<script setup lang="ts">
import "./assets/base.css";
import {
  FileCode2,
  Cpu,
  CircleCheck,
  Terminal,
  Settings,
  ChevronDown,
} from "lucide-vue-next";
import { hex } from "../engine/types";
const project = useProject(),
  m = useMachine(),
  ui = useLayout(),
  o = ui.options;
onMounted(() => m.assemble());
onBeforeUnmount(() => m.stop());
</script>
<template>
  <Workspace>
    <template #tools><Controls /></template>
    <template #rail
      ><button title="Settings" class="mt-auto" @click="ui.toggle('Settings')">
        <Settings /></button
    ></template>
    <template #drawer><Preferences v-if="ui.side === 'Settings'" /></template>
    <div class="bar tabs">
      <button class="selected"><FileCode2 />{{ project.file.name }}</button>
    </div>
    <SourceEditor />
    <template #inspector><Registers /></template>
    <template #bottom>
      <div class="bar tabs">
        <button
          v-for="name in ['Problems', 'History']"
          :key="name"
          :class="{ selected: ui.lower === name }"
          @click="ui.lower = name"
        >
          {{ name }}
        </button>
        <button
          class="ml-auto"
          title="Collapse panel"
          @click="o.bottom = false"
        >
          <ChevronDown />
        </button>
      </div>
      <div class="scroll p-4 mono">
        <template v-if="ui.lower === 'History'"
          ><div v-for="(a, i) in m.snap?.history" :key="i">
            {{ hex(a) }}
          </div></template
        >
        <template v-else
          ><div v-for="(d, i) in project.problems" :key="i" class="error">
            {{ d.line }} {{ d.message }}
          </div>
          <span v-if="!project.problems.length" class="muted"
            >No problems detected.</span
          ></template
        >
      </div>
    </template>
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
