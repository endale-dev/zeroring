<script setup lang="ts">
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import { Copy, Download, Trash2, Check, CornerDownLeft } from "lucide-vue-next";
import { download } from "../files";
const ui = useLayout(),
  p = useProject(),
  m = useMachine();
const host = ref<HTMLDivElement>(),
  input = ref(""),
  field = ref<HTMLInputElement>();
let terminal: Terminal, observer: ResizeObserver;
function submit(eof = false) {
  m.send({ type: "input", value: eof ? "" : input.value + "\n", eof });
  input.value = "";
}
function clear() {
  terminal.reset();
  m.text = "";
}
async function copy() {
  await navigator.clipboard.writeText(m.text);
  ui.notify("Terminal output copied");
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
    <div class="flex items-center muted gap-2">
      <template v-if="m.program"
        ><Check class="accent" :size="15" />Assembled {{ p.file.name }}
        <span>·</span> {{ m.program.regions[0]?.size }} bytes of code</template
      >
      <span v-else>{{
        m.status === "Assembling"
          ? "Assembling…"
          : "Assemble to start a session"
      }}</span>
      <span class="ml-auto text-xs">Linux x86-64 · Educational</span>
      <button title="Copy output" @click="copy"><Copy /></button>
      <button title="Download output" @click="download('output.txt', m.text)">
        <Download />
      </button>
      <button title="Clear terminal" @click="clear"><Trash2 /></button>
    </div>
    <div ref="host" class="flex-1 min-h-0 mt-2 overflow-hidden" />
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
    <span v-if="m.status === 'Exited'" class="accent"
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
