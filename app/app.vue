<script setup lang="ts">
import "./assets/base.css";
import "./assets/responsive.css";
import { cpus, site, repo } from "./cpus";
import Landing from "./Landing.vue";
import Credits from "./Credits.vue";
const Playground = defineAsyncComponent(() => import("./Playground.vue"));
const path = useRequestURL().pathname.replace(/\/$/, "") || "/";
const cpu = cpus.find((c) => c.path === path);
const credits = path === "/credits";
const title = cpu
  ? cpu.name + " Assembly Playground and Debugger | ZeroRing"
  : credits
    ? "Open-source credits | ZeroRing"
    : "ZeroRing | Online Assembly Playground and Debugger";
const description = cpu
  ? "Write and run " +
    cpu.name +
    " assembly with " +
    cpu.isa +
    " in your browser. Step through instructions, set breakpoints and inspect registers, memory and the stack."
  : credits
    ? "Meet the projects behind ZeroRing’s assemblers, CPU emulators, editor and terminal. Find upstream source code and license notices."
    : "Write, assemble and debug " +
      cpus.map((c) => c.name).join(", ") +
      " code online. Step through instructions and inspect registers and memory in your browser.";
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
  robots: cpu || credits || path === "/" ? "index,follow" : "noindex",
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
        <h1>{{ cpu.name }} assembly playground</h1>
        <p>{{ description }}</p>
        <p>The editor requires JavaScript and WebAssembly.</p>
      </main></template
    ></ClientOnly
  >
  <Credits v-else-if="credits" /><Landing v-else />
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
