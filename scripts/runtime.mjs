import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
const out = "public/runtime/";
mkdirSync(out, { recursive: true });
for (const [name, path, factory] of [
  ["nasm", "public/nasm/nasm.js", "createNasm"],
  [
    "unicorn",
    "node_modules/@alexaltea/unicorn-js/dist/unicorn_x86.js",
    "MUnicorn",
  ],
  [
    "capstone",
    "node_modules/@alexaltea/capstone-js/dist/capstone.js",
    "MCapstone",
  ],
]) {
  // Emscripten emits classic scripts. Expose the factory to a module worker.
  writeFileSync(
    out + name + ".js",
    readFileSync(path, "utf8") + "\nexport default " + factory + ";\n",
  );
  if (name !== "nasm")
    copyFileSync(
      "node_modules/@alexaltea/" + name + "-js/LICENSE",
      out + name + "-LICENSE.txt",
    );
}
copyFileSync(
  "node_modules/@alexaltea/capstone-js/dist/capstone.wasm",
  out + "capstone.wasm",
);
const notices = [];
for (const name of Object.keys(
  JSON.parse(readFileSync("package.json", "utf8")).dependencies,
)) {
  const root = "node_modules/" + name + "/";
  const { version, license } = JSON.parse(
    readFileSync(root + "package.json", "utf8"),
  );
  notices.push(
    name + " " + version + " (" + license + ")",
    readFileSync(root + "LICENSE", "utf8"),
  );
  if (name === "monaco-editor")
    notices.push(readFileSync(root + "ThirdPartyNotices.txt", "utf8"));
}
writeFileSync(out + "THIRD-PARTY.txt", notices.join("\n\n"));
