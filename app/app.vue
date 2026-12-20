<script setup lang="ts">
import "./assets/base.css";
import "./assets/responsive.css";
import {
  FileCode2,
  Files as FilesIcon,
  Plus,
  X,
  Settings,
  BookOpen,
  LibraryBig,
} from "lucide-vue-next";
import { hex } from "../engine/types";
import { useShortcuts } from "./shortcuts";
const project = useProject(),
  m = useMachine(),
  ui = useLayout();
useShortcuts();
watch(
  () => m.status,
  (status) => {
    if (["Assembling", "Idle", "Stopped", "Exited"].includes(status)) {
      ui.debugInspector = undefined;
      if (status !== "Exited") ui.requestedPanel = undefined;
    }
    if (m.tracing && m.snap && ui.debugInspector === undefined) {
      ui.debugInspector = true;
      ui.upper = "Registers";
    }
  },
);
watch([() => m.program, () => m.snap?.count, () => ui.lower], () => {
  ui.inspectAddress = undefined;
});

onMounted(() => m.assemble());
onBeforeUnmount(() => m.stop());
</script>
<template>
  <Workspace>
    <template #tools>
      <div class="menus flex items-center">
        <button @click="ui.toggle('Files')">File</button>
        <button title="Examples" @click="ui.toggle('Examples')">
          Examples
        </button>
        <button title="Instruction reference" @click="ui.toggle('Reference')">
          Reference
        </button>
      </div>
    </template>
    <template #controls><Controls /> </template>
    <template #rail>
      <button
        title="Files"
        :class="{ active: ui.side === 'Files' }"
        @click="ui.toggle('Files')"
      >
        <FilesIcon />
      </button>
      <button
        aria-label="Browse examples"
        :class="{ active: ui.side === 'Examples' }"
        @click="ui.toggle('Examples')"
      >
        <LibraryBig />
      </button>
      <button
        aria-label="Open reference"
        :class="{ active: ui.side === 'Reference' }"
        @click="ui.toggle('Reference')"
      >
        <BookOpen />
      </button>
      <button
        title="Settings"
        class="mt-auto"
        :class="{ active: ui.side === 'Settings' }"
        @click="ui.toggle('Settings')"
      >
        <Settings />
      </button>
    </template>
    <template #drawer
      ><Preferences v-if="ui.side === 'Settings'" /><Files
        v-else-if="ui.side === 'Files'" /><Library v-else
    /></template>
    <div class="bar tabs">
      <button
        v-for="f in project.tabs"
        :key="f.id"
        :aria-label="f.name"
        :class="{ selected: f.id === project.active }"
        @click="project.select(f.id)"
      >
        <FileCode2 />{{ f.name
        }}<X
          v-if="project.files.length > 1"
          :size="13"
          aria-label="Close tab"
          @click.stop="project.close(f.id)"
        />
      </button>
      <button title="New file" @click="project.create()"><Plus /></button>
      <div
        v-if="m.tracing && m.snap"
        class="step-key flex items-center ml-auto"
      >
        <span
          v-if="m.snap.last"
          class="changed"
          :title="m.snap.last.mnemonic + ' ' + m.snap.last.operands"
          >Last {{ m.snap.last.line ?? hex(m.snap.last.address) }}</span
        >
        <span
          v-if="m.current"
          class="accent"
          :title="m.current.mnemonic + ' ' + m.current.operands"
          >{{
            m.status === "Waiting"
              ? "Waiting"
              : m.status === "Error"
                ? "Fault"
                : "Next"
          }}
          {{ m.current.line ?? hex(m.current.address) }}</span
        >
      </div>
    </div>
    <SourceEditor />
    <template #inspector><Inspector /></template>
    <template #bottom><Output /></template>
    <template #status>
      <span
        class="state"
        :class="{
          error: m.status === 'Error',
          changed: m.status === 'Paused' || m.status === 'Breakpoint',
          accent: m.running || m.status === 'Ready',
        }"
        >{{ m.status
        }}<template v-if="m.running && m.auto">
          · {{ ui.options.speed }} / s</template
        ></span
      >
      <span v-if="m.snap" class="mono">RIP {{ hex(m.snap.regs.RIP, 8) }}</span>
      <span v-if="m.tracing && project.current"
        >Line {{ project.current }}</span
      >
      <span
        v-if="m.snap"
        :title="
          m.program
            ? m.program.regions.reduce((sum, r) => sum + r.mapped, 0) / 1024 +
              ' KiB mapped'
            : ''
        "
        >{{ m.snap.count }}
        {{ m.snap.count === 1 ? "instruction" : "instructions" }}</span
      >
      <span class="ml-auto desktop-info"
        >Ln {{ project.line }}, Col {{ project.column }}</span
      >
      <span class="desktop-info">NASM</span>
      <select
        class="desktop-info"
        aria-label="Architecture"
        title="Educational Linux environment"
      >
        <option>Linux x86-64</option>
      </select>
    </template>
  </Workspace>
</template>
<style>
.step-key {
  font: 12px var(--code);
  gap: 14px;
  padding: 0 10px;
  white-space: nowrap;
}
.state {
  font-weight: 550;
  display: flex;
  align-items: center;
  gap: 7px;
}
.state:before {
  content: "";
  height: 6px;
  width: 6px;
  border-radius: 50%;
  background: currentColor;
}
main footer select {
  background: none;
  border: none;
  min-height: 21px;
  padding: 0;
  color: inherit;
  appearance: none;
}
main footer select option {
  background: var(--panel);
}
@media (max-width: 900px) {
  .step-key {
    gap: 8px;
    font-size: 11px;
    padding: 0 4px;
  }
}
</style>
