<script setup lang="ts">
import {
  FilePlus,
  Upload,
  Download,
  Save,
  Copy,
  Pencil,
  Trash2,
  FileCode2,
} from "lucide-vue-next";
import { download } from "../files";
const p = useProject(),
  ui = useLayout(),
  input = ref<HTMLInputElement>();
async function read() {
  const f = input.value?.files?.[0];
  if (!f) return;
  if (f.size > 131072 || !f.name.toLowerCase().endsWith(".asm"))
    return ui.notify("Choose an .asm file up to 128 KiB.");
  p.open(f.name, await f.text());
  ui.mobile = "Editor";
  ui.side = "";
}
function rename() {
  const name = prompt("Rename assembly file", p.file.name)?.trim();
  if (name) p.file.name = p.unique(name, p.file.id);
}
function remove() {
  if (!confirm("Permanently delete " + p.file.name + " from this browser?"))
    return;
  p.remove();
}
</script>
<template>
  <section class="files p-3">
    <input
      ref="input"
      type="file"
      accept=".asm"
      style="display: none"
      @change="read"
    />
    <button @click="p.create()"><FilePlus />New file</button>
    <button @click="input?.click()"><Upload />Import .asm</button>
    <button @click="p.save(true)">
      <Save />Save locally <small class="ml-auto">Ctrl S</small>
    </button>
    <button @click="download(p.file.name, p.file.source)">
      <Download />Export .asm
    </button>
    <div class="caption mt-5 mb-2">Local files</div>
    <button
      v-for="f in p.files"
      :key="f.id"
      :class="{ active: p.active === f.id }"
      @click="p.select(f.id)"
    >
      <FileCode2 />{{ f.name }}
    </button>
    <div class="flex mt-3">
      <button title="Rename file" @click="rename"><Pencil /></button>
      <button
        title="Duplicate file"
        @click="p.open(p.file.name, p.file.source)"
      >
        <Copy />
      </button>
      <button title="Delete file" @click="remove"><Trash2 /></button>
    </div>
  </section>
</template>
<style>
.files > button:not(.monaco-editor *) {
  width: 100%;
  justify-content: start;
  overflow: hidden;
  min-height: 34px;
}
</style>
