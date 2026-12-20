import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
const out = "public/runtime/";
mkdirSync(out, { recursive: true });
for (const [name, path, factory] of [
  [
    "keystone",
    "node_modules/@alexaltea/keystone-js/dist/keystone.js",
    "MKeystone",
  ],
  [
    "unicorn_arm",
    "node_modules/@alexaltea/unicorn-js/dist/unicorn_arm.js",
    "MUnicorn",
  ],
  [
    "unicorn_aarch64",
    "node_modules/@alexaltea/unicorn-js/dist/unicorn_aarch64.js",
    "MUnicorn",
  ],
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
  if (name !== "nasm" && !name.startsWith("unicorn_"))
    copyFileSync(
      "node_modules/@alexaltea/" + name + "-js/LICENSE",
      out + name + "-LICENSE.txt",
    );
}
copyFileSync(
  "node_modules/@alexaltea/capstone-js/dist/capstone.wasm",
  out + "capstone.wasm",
);
copyFileSync(
  "node_modules/@alexaltea/keystone-js/dist/keystone.wasm",
  out + "keystone.wasm",
);
// Extract reference metadata without loading the simulator on the landing page.
const { RISCV, RISCV_REGISTERS } = await import("@specy/risc-v");
RISCV.setIs64Bit(true);
const reference = Object.create(null);
for (const i of RISCV.getInstructionSet()) {
  reference[i.name] ??= {
    name: i.name,
    forms: "",
    purpose: i.description,
    example: i.example,
    flags: "",
    mistake: "",
  };
}
writeFileSync(
  "app/editor/rars.json",
  JSON.stringify({ names: RISCV_REGISTERS, reference }),
);
const notices = [
  "public/nasm/LICENSE",
  "public/nasm/PORT-LICENSE",
  "public/notices/unicorn-COPYING",
  "public/notices/keystone-NOTICES.txt",
  "public/notices/capstone-LICENSE.TXT",
].map((path) => path + "\n" + readFileSync(path, "utf8"));
for (const name of Object.keys(
  JSON.parse(readFileSync("package.json", "utf8")).dependencies,
)) {
  const root = "node_modules/" + name + "/";
  const { version, license } = JSON.parse(
    readFileSync(root + "package.json", "utf8"),
  );
  notices.push(
    name + " " + version + " (" + license + ")",
    readFileSync(
      name === "@specy/risc-v"
        ? "public/notices/RARS-LICENSE.txt"
        : root + "LICENSE",
      "utf8",
    ),
  );
  if (name === "monaco-editor")
    notices.push(readFileSync(root + "ThirdPartyNotices.txt", "utf8"));
}
writeFileSync(out + "THIRD-PARTY.txt", notices.join("\n\n"));
