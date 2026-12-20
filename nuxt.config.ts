import tailwindcss from "@tailwindcss/vite";
export default defineNuxtConfig({
  ssr: false,
  nitro: { prerender: { routes: ["/x86_64", "/riscv"] } },
  compatibilityDate: "2025-10-01",
  devtools: { enabled: false },
  modules: ["@pinia/nuxt"],
  typescript: { strict: true },
  vite: { plugins: [tailwindcss()], worker: { format: "es" } },
  app: {
    head: {
      link: [{ rel: "icon", href: "/mark.svg" }],
      title: "ZeroRing · Assembly playground",
      htmlAttrs: { lang: "en" },
    },
  },
});
