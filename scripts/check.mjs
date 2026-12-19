import { build } from "esbuild";
import { cpSync } from "node:fs";
for (const dir of ["runtime", "nasm"])
  cpSync("public/" + dir, ".engine-tests/" + dir, { recursive: true });
for (const [file, name] of [
  ["tests/adapters.ts", "check"],
  ["engine/worker.ts", "worker"],
]) {
  await build({
    entryPoints: [file],
    bundle: true,
    format: "esm",
    outfile: ".engine-tests/runtime/" + name + ".js",
  });
}
