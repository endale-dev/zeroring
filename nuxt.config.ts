import tailwindcss from "@tailwindcss/vite";
import { cpus } from "./app/cpus";
const gtmId =
  process.env.NODE_ENV === "production"
    ? (process.env.NUXT_PUBLIC_GTM_ID ?? "GTM-KDLKGKGZ")
    : "";
if (gtmId && !/^GTM-[A-Z0-9]+$/.test(gtmId))
  throw new Error("Invalid NUXT_PUBLIC_GTM_ID");
export default defineNuxtConfig({
  ssr: true,
  hooks: {
    "build:manifest"(manifest) {
      // Full-page navigation loads the selected editor. Avoid speculative downloads
      // of Monaco and its dependencies on the picker, guide and credits pages.
      for (const asset of Object.values(manifest)) asset.prefetch = false;
    },
  },
  nitro: {
    prerender: {
      routes: ["/", "/credits", "/examples", ...cpus.map((c) => c.path)],
      crawlLinks: false,
      failOnError: true,
    },
  },
  compatibilityDate: "2025-10-01",
  devtools: { enabled: false },
  modules: ["@pinia/nuxt"],
  typescript: { strict: true },
  vite: { plugins: [tailwindcss()], worker: { format: "es" } },
  app: {
    head: {
      link: [{ rel: "icon", href: "/mark.svg", type: "image/svg+xml" }],
      htmlAttrs: { lang: "en" },
      meta: [{ name: "theme-color", content: "#101214" }],
      script: gtmId
        ? [
            {
              key: "google-tag-manager",
              tagPriority: "high",
              innerHTML: `if(location.hostname==='zeroring.dev'||location.hostname==='www.zeroring.dev'){(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');}`,
            },
          ]
        : [],
      noscript: gtmId
        ? [
            {
              key: "google-tag-manager-fallback",
              tagPosition: "bodyOpen",
              innerHTML: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe>`,
            },
          ]
        : [],
    },
  },
});
