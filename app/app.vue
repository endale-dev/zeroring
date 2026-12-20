<script setup lang="ts">
import "./assets/base.css";
import "./assets/responsive.css";
import { cpus, site, repo } from "./cpus";
import Landing from "./Landing.vue";
import Credits from "./Credits.vue";
import LoopGuide from "./LoopGuide.vue";
const Playground = defineAsyncComponent(() => import("./Playground.vue"));
const path = useRequestURL().pathname.replace(/\/$/, "") || "/";
const cpu = cpus.find((c) => c.path === path);
const credits = path === "/credits";
const examples = path === "/examples";
const title =
  (cpu?.title ??
    (credits
      ? "Open-source credits"
      : examples
        ? "Assembly Loop Examples for x86-64, RISC-V and ARM"
        : "Online Assembly Playground and Debugger")) + " | ZeroRing";
const description =
  cpu?.description ??
  (credits
    ? "Find the assemblers, CPU emulators, editor and terminal behind ZeroRing, with upstream source code and license notices."
    : examples
      ? "Compare a countdown loop in x86-64 NASM, RISC-V, ARM32 and ARM64 assembly. Run each example and check the register values after every branch."
      : "Write and run assembly online for x86-64, RISC-V, ARM32 and ARM64. Step through code, set breakpoints and inspect registers and memory in your browser.");
const url = site + path;
useSeoMeta({
  title,
  description,
  ogType: "website",
  ogSiteName: "ZeroRing",
  ogTitle: title,
  ogDescription: description,
  ogUrl: url,
  ogImage: site + "/share.png",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: "ZeroRing online assembly playground",
  twitterCard: "summary_large_image",
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: site + "/share.png",
  robots:
    cpu || credits || examples || path === "/" ? "index,follow" : "noindex",
});
useHead({
  link: [{ rel: "canonical", href: url }],
  script:
    path === "/"
      ? [
          {
            type: "application/ld+json",
            innerHTML: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                { "@type": "WebSite", name: "ZeroRing", url },
                {
                  "@type": "WebApplication",
                  name: "ZeroRing",
                  description,
                  url,
                  applicationCategory: "DeveloperApplication",
                  operatingSystem: "Any",
                  isAccessibleForFree: true,
                  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
                  image: site + "/share.png",
                  sameAs: repo,
                  featureList: cpus.map(
                    (c) => c.name + " assembler and debugger",
                  ),
                },
              ],
            }),
          },
        ]
      : [],
});
</script>
<template>
  <ClientOnly v-if="cpu"
    ><Playground /><template #fallback
      ><main class="fallback">
        <a href="/">ZeroRing</a>
        <h1>{{ cpu.title }}</h1>
        <p>{{ description }}</p>
        <p>The editor requires JavaScript and WebAssembly.</p>
        <a :href="'/examples#' + cpu.path.slice(1)"
          >Read the {{ cpu.name }} loop example</a
        >
      </main></template
    ></ClientOnly
  >
  <LoopGuide v-else-if="examples" /><Credits v-else-if="credits" /><Landing
    v-else
  />
</template>
<style>
.fallback {
  padding: 32px;
  gap: 12px;
}
main header .cpu-switch {
  font: 500 12px var(--code);
  min-height: 27px;
  color: var(--mint);
  padding: 0 6px;
}
main header .cpu-switch option {
  color: var(--text);
  background: var(--panel);
}
</style>
