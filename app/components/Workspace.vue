<script setup lang="ts">
import { rv } from "../target";
function switchCPU(e: Event) {
  location.assign((e.target as HTMLSelectElement).value);
}
import {
  Maximize,
  Minimize,
  PanelRight,
  PanelBottom,
  Sun,
  Moon,
  Settings2,
} from "lucide-vue-next";
const ui = useLayout(),
  o = ui.options;

const area = ref<HTMLElement>();
function resize(axis: "width" | "height", e: PointerEvent) {
  const div = e.currentTarget as HTMLElement;
  div.setPointerCapture(e.pointerId);
  const r = area.value!.getBoundingClientRect();
  div.onpointermove = (event) => {
    o[axis] = Math.round(
      Math.min(
        65,
        Math.max(
          18,
          100 *
            (axis === "width"
              ? (r.right - event.clientX) / r.width
              : (r.bottom - event.clientY) / r.height),
        ),
      ),
    );
  };
  div.onlostpointercapture = () => {
    div.onpointermove = null;
  };
}
</script>
<template>
  <main
    :class="{ light: o.light, focused: ui.focus }"
    @keydown.esc="ui.side = ''"
  >
    <header v-show="!ui.focus" class="flex items-center">
      <a href="/" class="brand flex items-center" title="Choose a CPU">
        <svg
          width="24"
          height="24"
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          stroke-width="2.6"
        >
          <circle cx="16" cy="16" r="13" />
          <path d="M16 8a8 8 0 1 1-8 8M6 26 26 6" />
          <circle cx="10" cy="10" r="1.6" fill="currentColor" stroke="none" />
        </svg>
        ZeroRing</a
      ><select
        class="cpu-switch"
        aria-label="Switch CPU"
        :value="rv ? '/riscv' : '/x86_64'"
        @change="switchCPU"
      >
        <option value="/x86_64">x86-64</option>
        <option value="/riscv">RISC-V</option>
      </select>
      <slot name="tools" />
      <div class="flex items-center ml-auto">
        <button title="Switch theme" @click="o.light = !o.light">
          <Moon v-if="o.light" /><Sun v-else />
        </button>
        <button title="Settings (Ctrl+,)" @click="ui.toggle('Settings')">
          <Settings2 />
        </button>
      </div>
    </header>
    <div class="command-bar flex items-center">
      <slot name="controls" />
      <div class="view-actions flex items-center ml-auto">
        <template v-if="!ui.focus">
          <button
            class="panel-switch"
            title="Toggle bottom panel"
            :aria-pressed="ui.showOutput"
            @click="ui.toggleOutput()"
          >
            <PanelBottom />
          </button>
          <button
            class="panel-switch"
            title="Toggle inspector"
            :aria-pressed="ui.showInspector"
            @click="ui.toggleInspector()"
          >
            <PanelRight />
          </button>
        </template>
        <button
          :title="
            (ui.focus ? 'Exit focus mode' : 'Focus mode') +
            ' (Ctrl+Shift+Enter)'
          "
          :aria-pressed="ui.focus"
          @click="ui.toggleFocus()"
        >
          <Minimize v-if="ui.focus" /><Maximize v-else /><span>{{
            ui.focus ? "Exit focus" : "Focus"
          }}</span>
        </button>
      </div>
    </div>
    <div class="mobile">
      <button
        v-for="tab in ui.focus
          ? ['Editor', 'Output']
          : ['Editor', 'CPU', 'Output']"
        :key="tab"
        :class="{ active: ui.mobile === tab }"
        @click="ui.mobile = tab"
      >
        {{ tab }}
      </button>
    </div>
    <div class="flex flex-1 min-h-0 relative">
      <nav v-if="!ui.focus" class="rail" :class="{ optional: !o.activityBar }">
        <slot name="rail" />
      </nav>
      <aside v-if="ui.side" class="drawer" :class="{ flush: !o.activityBar }">
        <div class="bar">
          <b>{{ ui.side }}</b><button
            class="ml-auto"
            title="Close"
            @click="ui.side = ''"
          >
            ✕
          </button>
        </div>
        <slot name="drawer" />
      </aside>
      <section
        ref="area"
        class="workspace"
        :data-mobile="ui.mobile"
        :style="{
          '--w': ui.showInspector ? 'max(310px,' + o.width + '%)' : '0px',
          '--h': ui.showOutput ? o.height + '%' : '0px',
        }"
      >
        <article class="editor"><slot /></article>
        <article class="bottom" :class="{ collapsed: !ui.showOutput }">
          <div
            class="handle horizontal"
            @pointerdown="resize('height', $event)"
            @dblclick="o.height = ui.defaults.height"
          />
          <slot name="bottom" />
        </article>
        <article class="inspector" :class="{ collapsed: !ui.showInspector }">
          <div
            class="handle vertical"
            @pointerdown="resize('width', $event)"
            @dblclick="o.width = ui.defaults.width"
          />
          <slot name="inspector" />
        </article>
      </section>
    </div>
    <footer class="flex items-center"><slot name="status" /></footer>
    <div v-if="ui.message" role="status" class="toast">{{ ui.message }}</div>
  </main>
</template>
