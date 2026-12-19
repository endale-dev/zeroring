import tailwindcss from "@tailwindcss/vite";
export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: "2025-10-01",
  devtools: { enabled: false },
  modules: ["@pinia/nuxt"],
  typescript: { strict: true },
  vite: { plugins: [tailwindcss()], worker: { format: "es" } },
  app: {
    head: {
      link: [{ rel: "icon", href: "/mark.svg" }],
      title: "ZeroRing · x86-64 Playground",
      htmlAttrs: { lang: "en" },
    },
  },
});
