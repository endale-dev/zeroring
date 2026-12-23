<script setup lang="ts">
import { ArrowLeft, ArrowUpRight } from "lucide-vue-next";
import { repo } from "./cpus";
const ui = useLayout();
// Store the upstream owner/repo only. Project domains can change hands.
const groups = [
  {
    title: "Assembly and execution",
    links: [
      [
        "Keystone",
        "keystone-engine/keystone",
        "ARM32 and ARM64 assembler",
        "GPL-2.0",
      ],
      [
        "LLVM",
        "llvm/llvm-project",
        "Assembler components bundled with Keystone",
        "Illinois / NCSA",
      ],
      [
        "Keystone.js",
        "AlexAltea/keystone.js",
        "Keystone WebAssembly port",
        "GPL-2.0",
      ],
      ["NASM", "netwide-assembler/nasm", "x86-64 assembler", "BSD-2-Clause"],
      [
        "WorkbenchNP2",
        "uraraworks/WorkbenchNP2",
        "NASM WebAssembly port",
        "MIT",
      ],
      ["Unicorn", "unicorn-engine/unicorn", "CPU emulation", "GPL-2.0"],
      [
        "Unicorn.js",
        "AlexAltea/unicorn.js",
        "Unicorn browser bindings",
        "GPL-2.0",
      ],
      [
        "Capstone",
        "capstone-engine/capstone",
        "Instruction decoding",
        "BSD-3-Clause",
      ],
      [
        "Capstone.js",
        "AlexAltea/capstone.js",
        "Capstone browser bindings",
        "BSD-3-Clause",
      ],
      ["RARS", "TheThirdOne/rars", "RISC-V assembler and simulator", "MIT"],
      [
        "Specy / RARS",
        "Specy/rars",
        "RARS browser port and instruction reference",
        "MIT",
      ],
    ],
  },
  {
    title: "Editor and interface",
    links: [
      ["Monaco Editor", "microsoft/monaco-editor", "Source editor", "MIT"],
      ["xterm.js", "xtermjs/xterm.js", "Terminal and Fit addon", "MIT"],
      ["Vue", "vuejs/core", "User interface", "MIT"],
      ["Nuxt", "nuxt/nuxt", "Static pages and application framework", "MIT"],
      ["Pinia", "vuejs/pinia", "Workspace state", "MIT"],
      ["Tailwind CSS", "tailwindlabs/tailwindcss", "Styles", "MIT"],
      ["Lucide", "lucide-icons/lucide", "Interface icons", "ISC / MIT"],
      ["Inter", "rsms/inter", "Interface typeface", "OFL-1.1"],
      ["JetBrains Mono", "JetBrains/JetBrainsMono", "Code typeface", "OFL-1.1"],
      ["Fontsource", "fontsource/font-files", "Self-hosted fonts", "OFL-1.1"],
    ],
  },
];
</script>
<template>
  <main class="credits" :class="{ light: ui.options.light }">
    <header class="flex items-center">
      <a href="/" class="brand flex items-center"
        ><img src="/mark.svg" width="26" alt="" />ZeroRing</a
      ><a class="ml-auto flex items-center gap-2 muted" href="/"
        ><ArrowLeft :size="15" />Choose a CPU</a
      >
    </header>
    <div class="content">
      <h1>Open-source credits</h1>
      <p class="muted">
        ZeroRing runs in your browser thanks to the people who build and
        maintain these projects. Each project links to its source on GitHub.
      </p>
      <section v-for="group in groups" :key="group.title">
        <h2>{{ group.title }}</h2>
        <a
          v-for="[name, repository, role, license] in group.links"
          :key="name"
          :href="'https://github.com/' + repository"
          rel="noopener noreferrer"
          target="_blank"
          ><strong>{{ name }} <ArrowUpRight :size="13" /></strong
          ><span>{{ role }}</span
          ><small class="mono">{{ license }}</small></a
        >
      </section>
      <h2>Source and licenses</h2>
      <div class="flex gap-5 flex-wrap accent">
        <a href="/runtime/THIRD-PARTY.txt">License notices</a
        ><a :href="repo + '/blob/main/docs/dependencies.md'"
          >Build and distribution notes</a
        ><a :href="repo">ZeroRing on GitHub</a>
      </div>
    </div>
  </main>
</template>
<style scoped>
.credits {
  overflow: auto;
}
.credits header {
  height: 56px;
  padding-inline: 4vw;
}
.content {
  width: min(810px, 90%);
  margin: 50px auto 70px;
  line-height: 1.6;
  font-size: 14px;
}
h1 {
  font-size: clamp(30px, 4vw, 40px);
  font-weight: 600;
  letter-spacing: -1.5px;
}
h2 {
  font-size: 18px;
  margin: 32px 0 12px;
  font-weight: 580;
  letter-spacing: -0.35px;
}
section a {
  display: grid;
  grid-template-columns: 1.2fr 2.6fr auto;
  gap: 10px;
  align-items: center;
  padding: 12px 0;
  border-top: 1px solid var(--edge);
  color: var(--muted);
}
strong {
  display: flex;
  gap: 4px;
  align-items: center;
  color: var(--text);
  font-weight: 520;
}
a:hover strong,
a:hover {
  color: var(--mint);
}
@media (max-width: 650px) {
  section a {
    grid-template-columns: 1fr auto;
    gap: 4px;
  }
  section span {
    grid-row: 2;
    grid-column: 1/-1;
    font-size: 13px;
  }
  .content {
    margin-top: 25px;
  }
}
</style>
