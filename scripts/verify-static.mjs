import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { strict as assert } from "node:assert";

const root = ".output/public";
const read = (name) => readFileSync(join(root, name));
const home = read("index.html").toString();
assert.match(home, /ZeroRing/);
assert.doesNotMatch(
  home,
  /<link[^>]+rel="prefetch"[^>]+as="(?:script|style)"/,
  "Landing page should defer the editor",
);
// Check the actual prerendered links, including the no-JavaScript credits page.
const credits = read("credits/index.html").toString();
for (const [, href] of credits.matchAll(/<a\s[^>]*?\bhref="([^"]*)"/g)) {
  if (href === "/" || href === "/runtime/THIRD-PARTY.txt") continue;
  assert.match(
    href,
    /^https:\/\/github\.com\/[\w-]+\/[\w.-]+(?:\/blob\/main\/docs\/dependencies\.md)?$/,
    "Unexpected external credit link " + href,
  );
}
const titles = new Set();
const descriptions = new Set();
const sitemap = read("sitemap.xml").toString();
const routes = [
  "/",
  "/x86_64",
  "/riscv",
  "/arm",
  "/arm64",
  "/examples",
  "/credits",
];
for (const route of routes) {
  const html = read(join(route.slice(1), "index.html")).toString();
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(
    /<meta name="description" content="([^"]+)"/,
  )?.[1];
  assert(
    title?.includes("ZeroRing") && !titles.has(title),
    "Missing or duplicate title on " + route,
  );
  assert(
    description && !descriptions.has(description),
    "Missing or duplicate description on " + route,
  );
  titles.add(title);
  descriptions.add(description);
  assert.equal(
    html.match(/<h1\b/g)?.length,
    1,
    "Expected one primary heading on " + route,
  );
  assert.match(html, /<meta name="robots" content="index,follow"/);
  const canonical = "https://zeroring.dev" + route;
  assert(
    html.includes('rel="canonical" href="' + canonical + '"'),
    "Invalid canonical for " + route,
  );
  assert(
    sitemap.includes("<loc>" + canonical + "</loc>"),
    "Sitemap missing " + route,
  );
  if (route !== "/")
    assert(
      home.includes('href="' + route + '"'),
      "Home link missing for " + route,
    );
}
assert.equal((sitemap.match(/<loc>/g) || []).length, routes.length);
for (const file of [
  "nasm/nasm.wasm",
  "runtime/capstone.wasm",
  "runtime/keystone.wasm",
]) {
  assert(WebAssembly.validate(read(file)), file + " should be valid WASM");
}
for (const file of [
  "nasm/LICENSE",
  "nasm/PORT-LICENSE",
  "notices/capstone-LICENSE.TXT",
  "notices/unicorn-COPYING",
  "notices/keystone-NOTICES.txt",
  "runtime/keystone-LICENSE.txt",
  "notices/RARS-LICENSE.txt",
  "runtime/THIRD-PARTY.txt",
  "runtime/nasm.js",
  "runtime/unicorn.js",
  "runtime/unicorn_arm.js",
  "runtime/unicorn_aarch64.js",
  "runtime/keystone.js",
  "share.png",
  "robots.txt",
  "sitemap.xml",
  "runtime/capstone.js",
]) {
  assert(read(file).length > 0, "Empty " + file);
}
for (const name of [
  "runtime/check.js",
  "runtime/worker.js",
  ".env",
  ".git",
  ".research",
]) {
  assert(!existsSync(join(root, name)), name + " should not be deployed");
}
const chunks = readdirSync(join(root, "_nuxt"));
for (const prefix of ["editor.worker-", "worker-", "riscv.worker-"])
  assert(
    chunks.some((name) => name.startsWith(prefix) && name.endsWith(".js")),
    "Missing " + prefix,
  );
console.log(
  "Static artifact verified. All three workers, WASM files and licenses are present.",
);
