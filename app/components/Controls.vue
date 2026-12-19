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
      :disabled="machine.busy"
      title="Run (F5)"
      @click="machine.execute('run')"
    >
      <Play fill="currentColor" />Run
    </button>
    <button
      :disabled="!machine.running"
      title="Pause"
      @click="machine.send({ type: 'pause' })"
    >
      <Pause />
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
      <ArrowDownToLine />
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
        :disabled="machine.busy"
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
  background: #94cfb3;
  color: #10251e;
  margin-right: 5px;
}
.tools button.run:hover:not(:disabled) {
  background: #b0e5cc;
  color: #10251e;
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
