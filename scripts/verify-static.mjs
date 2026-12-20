import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { strict as assert } from "node:assert";

const root = ".output/public";
const read = (name) => readFileSync(join(root, name));
assert.match(read("index.html").toString(), /ZeroRing/);
for (const route of ["x86_64", "riscv"])
  assert.match(read(route + "/index.html").toString(), /ZeroRing/);
for (const file of ["nasm/nasm.wasm", "runtime/capstone.wasm"]) {
  assert(WebAssembly.validate(read(file)), file + " should be valid WASM");
}
for (const file of [
  "nasm/LICENSE",
  "nasm/PORT-LICENSE",
  "notices/capstone-LICENSE.TXT",
  "notices/unicorn-COPYING",
  "notices/RARS-LICENSE.txt",
  "runtime/THIRD-PARTY.txt",
  "runtime/nasm.js",
  "runtime/unicorn.js",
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
