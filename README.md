# ZeroRing

A local-first x86-64 learning environment built with Nuxt, TypeScript and WebAssembly. Source stays in the browser. The target is an educational subset of Linux user space.

## Start locally

Use Node 22.17+ and npm. From the repository root run `npm ci`, then `npm run dev`. The install script copies browser dependencies from the lockfile installation and creates the runtime notices. Open the local URL printed by Nuxt. No accounts, API keys or remote execution services are required.

The starter program assembles automatically. Press **F11** to step through the four argument loads. At the first syscall RAX is 1, RDI is 1, RSI points at the message and RDX is 17. Look up `message` in Memory to see its UTF-8 bytes. Return to Terminal and step the syscall. **F5** continues through exit.

- Open Examples to create editable copies. Choose **Reading terminal input** and run it to echo a line. Send EOF with Ctrl+D.
- **F5** runs at full speed until a breakpoint, input request, exit, error or execution limit. Press F5 during a run to pause. Press it again to continue with the same registers and memory. **Shift+F5** stops the session.
- **F4** runs to the instruction on the cursor line once. **F9** toggles a persistent breakpoint. **Step (F11)** executes one instruction. **Next (F10)** steps over a call.
- For timed stepping, open the arrow beside **Run** and choose a speed under **Auto-step**. Choose another speed there to change it while running. The time limit includes delays. After a pause, F5 resumes at full speed.
- When paused or auto-stepping in the editor and disassembly, **mint ▶** marks the next instruction, **amber ✓** the one just completed, and **blue** the previous three steps. When a loop revisits a line, the next instruction takes priority. The line numbers above the editor and the History tab help track repeated steps.
- Click the editor gutter or a disassembly circle to stop before an instruction. Select Details for the last step’s before-and-after values. Register arrows expose slices. Double-click values or writable memory bytes while paused to edit.
- Drag panel borders to resize. Double-click a divider to restore its default size. The toolbar restores hidden panels. Settings can restore the desktop activity bar. Use the CPU and Output switches on narrow screens.
- File saves stay with this browser origin. Export .asm files before clearing site data. Each tab assembles independently.

| Shortcut | Action |
|---|---|
| Ctrl+Enter | Reassemble and run |
| F4 | Run to cursor |
| F5 / Shift+F5 | Run, pause or continue / stop |
| F10 / F11 | Step over / into |
| F9 | Toggle source breakpoint |
| Ctrl+S | Save locally |
| Ctrl+F / Ctrl+H | Find / replace in the editor |
| Ctrl+, | Settings |

Browser shortcuts can take precedence. The toolbar and gutter provide pointer controls.

## Verification

Run `npx playwright install chromium` once, or set the environment variable `CHROME=chrome` to use installed Chrome. Run the suites in order because both browser suites use loopback port 4173.

```sh
npm run typecheck
npm run lint
npm test
npm run test:engine
npm run generate
npm run e2e
npm run preview
```

Generation includes a check for both workers, valid WASM binaries, notices and the absence of test entry points. The preview serves the static app at http://127.0.0.1:4174. Use HTTP or HTTPS for module workers and WebAssembly. For a static host such as Cloudflare Pages, the build command is `npm run generate` and the output folder is `.output/public`. Serve from the domain root with the correct MIME types for JS and WASM. No functions or server runtime are needed.

**Before public distribution**, review [dependencies and release obligations](docs/dependencies.md). In particular, the Unicorn build uses GPLv2. The repository owner needs to decide licensing for the combined application and provide corresponding sources. Generating static files does not publish a site.

See [architecture](docs/architecture.md) for the flat-binary loader, memory layout, educational syscall ABI, performance limits and unsupported inputs. [Progress](PROGRESS.md) records verification and remaining issues.
