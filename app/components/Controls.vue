<script setup lang="ts">
import {
  Play,
  Pause,
  Square,
  ArrowDownToLine,
  CornerRightDown,
  RotateCcw,
  Blocks,
  Gauge,
  Cpu,
} from "lucide-vue-next";
const machine = useMachine(),
  ui = useLayout();
</script>
<template>
  <div class="tools flex items-center">
    <div class="arch flex items-center gap-1">
      <Cpu :size="16" /><select
        aria-label="Architecture"
        title="Linux educational environment"
      >
        <option>x86-64</option>
      </select>
    </div>
    <i />
    <button
      class="assemble"
      :disabled="machine.busy"
      title="Assemble"
      @click="machine.assemble()"
    >
      <Blocks />Assemble
    </button>
    <button
      class="run"
      :class="{ pausing: machine.running }"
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
      :disabled="!machine.busy && !machine.snap"
      title="Stop (Shift+F5)"
      @click="machine.stop()"
    >
      <Square />
    </button>
    <i />
    <button
      :disabled="machine.busy"
      title="Step Into (F11)"
      @click="machine.execute('step')"
    >
      <ArrowDownToLine /><span class="step-label">Step</span>
    </button>
    <button
      :disabled="machine.busy"
      title="Step Over (F10)"
      @click="machine.execute('over')"
    >
      <CornerRightDown />
    </button>
    <button title="Reset" @click="machine.assemble()"><RotateCcw /></button>
    <i />
    <label class="flex items-center gap-1 muted"
      ><Gauge :size="16" /><select
        v-model.number="ui.options.speed"
        aria-label="Execution speed"
        title="Instructions per second"
      >
        <option
          v-for="speed in [1, 5, 10, 50, 100, 0]"
          :key="speed"
          :value="speed"
        >
          {{ speed ? speed + " / s" : "Max" }}
        </option>
      </select></label
    >
  </div>
</template>
<style>
.tools {
  gap: 3px;
  margin-inline: auto;
}
.tools i {
  height: 20px;
  width: 1px;
  background: var(--edge);
  margin: 0 8px;
}
.tools button.assemble,
.tools button.run {
  padding: 0 13px;
  font-weight: 600;
}
.tools button.assemble {
  border: 1px solid #41474e;
  color: var(--text);
  margin-right: 5px;
}
.tools button.run {
  min-width: 106px;
  background: #94cfb3;
  color: #10251e;
  margin-right: 5px;
}
.tools button.run:hover:not(:disabled) {
  background: #b0e5cc;
  color: #10251e;
}
.tools button.run.pausing {
  background: #e8b86d;
  color: #31230e;
}
.tools button.run.pausing:hover:not(:disabled) {
  background: #ffd296;
  color: #31230e;
}
@media (max-width: 1200px) {
  .step-label {
    display: none;
  }
  .tools button.run {
    min-width: 91px;
  }
}
@media (max-width: 420px) {
  .tools button.assemble svg {
    display: none;
  }
}
.tools select {
  background: transparent;
  border: none;
  padding: 0 2px;
  font-size: 12px;
}
.tools option {
  background: var(--bar);
}
.arch {
  color: var(--muted);
}
</style>
