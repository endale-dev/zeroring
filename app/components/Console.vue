<script setup lang="ts">
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import { CornerDownLeft } from "lucide-vue-next";
const ui = useLayout(),
  m = useMachine();
const host = ref<HTMLDivElement>(),
  input = ref(""),
  field = ref<HTMLInputElement>();
let terminal: Terminal, observer: ResizeObserver;
function submit(eof = false) {
  m.send({ type: "input", value: eof ? "" : input.value + "\n", eof });
  input.value = "";
}
onMounted(() => {
  terminal = new Terminal({
    fontFamily: "'JetBrains Mono Variable',monospace",
    fontSize: 14,
    lineHeight: 1.32,
    convertEol: true,
    disableStdin: true,
    cursorInactiveStyle: "none",
    allowProposedApi: false,
  });
  const fit = new FitAddon();
  terminal.loadAddon(fit);
  terminal.open(host.value!);
  observer = new ResizeObserver(() => {
    if (host.value?.clientHeight) fit.fit();
  });
  observer.observe(host.value!);
  watchEffect(() => {
    terminal.options.theme = ui.options.light
      ? { background: "#ffffff", foreground: "#1c2835" }
      : { background: "#141619", foreground: "#d9dee7" };
    terminal.options.scrollback = Math.min(
      10000,
      Math.max(10, ui.options.scrollback || 100),
    );
  });
  watch(
    () => m.text,
    (value, old) => {
      if (!old || !value.startsWith(old)) terminal.reset();
      terminal.write(
        old && value.startsWith(old) ? value.slice(old.length) : value,
      );
    },
    { immediate: true },
  );
  watch(
    () => m.status,
    async (status) => {
      if (status === "Waiting") {
        await nextTick();
        field.value?.focus();
      }
    },
    { immediate: true },
  );
});
onBeforeUnmount(() => {
  observer?.disconnect();
  terminal?.dispose();
});
</script>
<template>
  <div class="console flex flex-col flex-1 min-h-0">
    <div ref="host" class="flex-1 min-h-0 overflow-hidden" />
    <form
      v-if="m.status === 'Waiting'"
      class="flex items-center gap-2"
      @submit.prevent="submit()"
    >
      <label for="stdin" class="accent">Waiting for input</label
      ><input
        id="stdin"
        ref="field"
        v-model="input"
        class="flex-1"
        autocomplete="off"
        @keydown.ctrl.d.prevent="submit(true)"
      /><button><CornerDownLeft />Send</button
      ><button type="button" @click="submit(true)">EOF</button>
    </form>
    <span v-if="m.status === 'Exited'" class="muted"
      >Process exited{{
        m.snap?.exit !== undefined
          ? " with code " + m.snap.exit
          : " at end of text"
      }}</span
    >
  </div>
</template>
<style>
.console {
  padding: 8px 16px 12px;
  font: 12px var(--code);
}
.console button:not(.monaco-editor *) {
  min-height: 23px;
  padding: 0 4px;
}
.console button svg {
  width: 14px;
}
</style>
