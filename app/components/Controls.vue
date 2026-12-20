<script setup lang="ts">
import {
  Play,
  Pause,
  Square,
  ArrowDownToLine,
  CornerRightDown,
  RotateCcw,
  ChevronDown,
} from "lucide-vue-next";
const machine = useMachine(),
  ui = useLayout(),
  project = useProject();
const menu = ref<HTMLElement>(),
  trigger = ref<HTMLButtonElement>();
function position() {
  const rect = trigger.value!.getBoundingClientRect();
  const box = menu.value!;
  box.style.left =
    Math.max(6, Math.min(window.innerWidth - 244, rect.right - 186)) + "px";
  box.style.top = rect.bottom + 6 + "px";
}
function autoStep(speed: number) {
  menu.value?.hidePopover();
  ui.options.speed = speed;
  if (!machine.running) machine.execute("auto");
}
function runToCursor() {
  menu.value?.hidePopover();
  machine.execute({ line: project.line });
}
function breakpoint() {
  menu.value?.hidePopover();
  project.toggle(project.line);
}
</script>
<template>
  <div class="tools flex items-center">
    <button
      class="assemble"
      :disabled="machine.busy"
      title="Assemble"
      @click="machine.assemble()"
    >
      Assemble
    </button>
    <div
      class="run-group flex items-center"
      :class="{ pausing: machine.running }"
    >
      <button
        class="run"
        :disabled="machine.busy && !machine.running"
        :title="machine.action + ' (F5)'"
        @click="machine.toggleRun()"
      >
        <Pause v-if="machine.running" fill="currentColor" /><Play
          v-else
          fill="currentColor"
        />{{ machine.action }}
      </button>
      <button
        ref="trigger"
        class="run-options"
        aria-label="Run options"
        title="Run options"
        popovertarget="run-options"
        @click="position"
      >
        <ChevronDown />
      </button>
    </div>
    <div ref="menu" id="run-options" popover="auto" class="run-menu">
      <button :disabled="machine.busy" @click="runToCursor">
        Run to cursor <kbd>F4</kbd>
      </button>
      <button @click="breakpoint">
        {{
          project.file.lines.includes(project.line)
            ? "Remove breakpoint"
            : "Toggle breakpoint"
        }}<kbd>F9</kbd>
      </button>
      <div class="caption">Auto-step</div>
      <button
        v-for="speed in [1, 5, 10, 50, 100]"
        :key="speed"
        :disabled="machine.busy && !(machine.running && machine.auto)"
        @click="autoStep(speed)"
      >
        {{ speed }} {{ speed === 1 ? "instruction" : "instructions" }} / sec
        <span
          v-if="machine.auto && machine.running && ui.options.speed === speed"
          class="accent ml-auto"
          >Active</span
        >
      </button>
    </div>
    <button
      :disabled="!machine.busy && !machine.snap"
      title="Stop (Shift+F5)"
      @click="machine.stop()"
    >
      <Square /><span>Stop</span>
    </button>
    <i />
    <button
      :disabled="machine.busy"
      title="Step Into (F11)"
      @click="machine.execute('step')"
    >
      <ArrowDownToLine /><span>Step</span>
    </button>
    <button
      :disabled="machine.busy"
      title="Step Over (F10)"
      @click="machine.execute('over')"
    >
      <CornerRightDown /><span>Next</span>
    </button>
    <button title="Reset" @click="machine.assemble()">
      <RotateCcw /><span>Reset</span>
    </button>
  </div>
</template>
<style>
.tools {
  gap: 3px;
  overflow-x: auto;
  scrollbar-width: none;
}
.tools > * {
  flex: none;
}
.tools i {
  height: 18px;
  width: 1px;
  background: var(--edge);
  margin: 0 6px;
}
.tools .run-group {
  border-radius: 4px;
  background: var(--tint);
  color: var(--mint);
  margin-inline: 4px;
}
.tools .run-group.pausing {
  background: color-mix(in srgb, var(--amber) 14%, transparent);
  color: var(--amber);
}
.tools .run-group button:not(.monaco-editor *) {
  color: inherit;
  border-radius: 4px;
}
.tools .run-group button:hover:not(:disabled) {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.tools .run-group .run {
  min-width: 88px;
  font-weight: 600;
}
.tools .run-options {
  position: relative;
}
.tools .run-options:before {
  position: absolute;
  content: "";
  left: 0;
  width: 1px;
  height: 16px;
  background: currentColor;
  opacity: 0.23;
}
.tools .run-group svg {
  width: 14px;
  height: 14px;
}
.run-menu {
  position: fixed;
  inset: auto;
  margin: 0;
  padding: 5px;
  background: var(--panel);
  color: var(--text);
  border: 1px solid var(--edge);
  border-radius: 6px;
  width: 238px;
  box-shadow: 0 8px 24px #0002;
  max-height: 65dvh;
  overflow: auto;
}
.tools .run-menu button:not(.monaco-editor *) {
  width: 100%;
  justify-content: flex-start;
  font-size: 12px;
  color: var(--text);
  padding: 0 10px;
}
.run-menu kbd {
  margin-left: auto;
  font: 11px var(--code);
  color: var(--muted);
}
.run-menu .caption {
  border-top: 1px solid var(--edge);
  margin: 5px 0 2px;
  padding: 10px 10px 4px;
}
@media (max-width: 600px) {
  .tools > button span {
    display: none;
  }
  .tools .run-group .run {
    min-width: 80px;
  }
}
</style>
