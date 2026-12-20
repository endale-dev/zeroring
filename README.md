# ZeroRing

A browser-based assembly playground for x86-64, RISC-V, ARM32 and ARM64. Source, assembly and execution stay in the browser.

| Route | Workspace |
|---|---|
| `/` | CPU picker |
| `/x86_64` | NASM and Unicorn, with a subset of Linux user space |
| `/riscv` | RARS in RV64 mode, with educational environment calls |
| `/arm` | ARM32 (A32) with Keystone and Unicorn |
| `/arm64` | ARM64 (A64) with Keystone and Unicorn |
| `/examples` | A countdown loop in four assembly languages with debugger links |
| `/credits` | Open-source projects and license notices |

Use the CPU selector beside ZeroRing to switch. Click the logo to return to the picker. Switching opens a fresh execution session. The browser saves files, tabs and source breakpoints separately for each CPU. Existing x86-64 files keep their original storage key. Layout and theme are shared.

In **RISC-V**, run the starter to print a greeting. Try **Examples → Read an integer** and enter 21 to print 42. The register panel shows both numeric and ABI names. The assembler can expand a pseudo-instruction into several instructions, so a source line may stay highlighted across multiple steps. A source breakpoint stops on its first instruction. Use Disassembly to break at an individual address. The simulator uses RARS conventions for `ecall`, including services 1, 4, 5 and 10. It does not run a Linux kernel.

In **ARM32** or **ARM64**, run **Sum a loop** and check that R0 or X0 holds 55 and the Z flag is set. Try **Function call** and press F11, then F10 to step over the call. Both targets accept one fixed-width instruction per line and inline data at the end of the program. Use the stack for writable buffers. Thumb mode and separate data sections are unsupported. See [ARM execution and terminal calls](docs/architecture.md#arm-execution-and-terminal-calls).

## Site and analytics

The landing page, [loop examples](https://zeroring.dev/examples), [credits](https://zeroring.dev/credits) and editor introductions are prerendered for https://zeroring.dev. Open Graph and social cards use public/share.png. The sitemap and canonical URLs use the production domain. Changing the domain also requires updating public/robots.txt, public/sitemap.xml and the tracking host check.

Production builds reuse the ZeroRing Studio Google Tag Manager container `GTM-KDLKGKGZ`. The script runs on zeroring.dev and www.zeroring.dev. A noscript iframe is included in production HTML. Set `NUXT_PUBLIC_GTM_ID` to an empty string at build time to omit both, or provide another container ID. The application does not push source, registers or terminal contents into the data layer. Review the published container and consent configuration before deploying. Browser tests intercept the tag instead of sending traffic.

The landing page lets you step through a fixed loop trace. **Open in editor** opens the example in the selected debugger without executing it or replacing edits. [Search and launch notes](docs/search.md) cover the public domain transition, indexing checks and search research.

## Start locally

Use Node 22.17+ and npm. From the repository root run `npm ci`, then `npm run dev`. The install script copies browser dependencies from the lockfile installation and creates the runtime notices. Open the local URL printed by Nuxt. No accounts, API keys or remote execution services are required.

The **x86-64** starter program assembles automatically. Press **F11** to step through the four argument loads. At the first syscall RAX is 1, RDI is 1, RSI points at the message and RDX is 17. Look up `message` in Memory to see its UTF-8 bytes. Return to Terminal and step the syscall. **F5** continues through exit.

- Open Examples to create editable copies. Choose **Reading terminal input** and run it to echo a line. Send EOF with Ctrl+D.
- **F5** runs at full speed until a breakpoint, input request, exit, error or execution limit. Press F5 during a run to pause. Press it again to continue with the same registers and memory. **Shift+F5** stops the session.
- **F4** runs to the instruction on the cursor line once. **F9** toggles a persistent breakpoint. **Step (F11)** executes one instruction. **Next (F10)** steps over a call.
- For timed stepping, open the arrow beside **Run** and choose a speed under **Auto-step**. Choose another speed there to change it while running. The time limit includes delays. After a pause, F5 resumes at full speed.
- When paused or auto-stepping in the editor and disassembly, **mint ▶** marks the next instruction, **amber ✓** the one just completed, and **blue** the previous three steps. When a loop revisits a line, the next instruction takes priority. The line numbers above the editor and the History tab help track repeated steps.
- Click the editor gutter or a disassembly circle to stop before an instruction. Select a disassembly row to inspect its operands and jump to the matching source line without moving RIP.
- File saves stay with this browser origin. Export .asm files before clearing site data. Each tab assembles independently.

## Workspace

The editor starts with 70% of the upper workspace on desktop. The bottom panel spans the full width. Drag either divider to resize it, or double-click to reset it. The browser remembers panel sizes, visibility and the selected bottom tab. **Settings → Restore panel layout** returns to the defaults.

- **Registers** shows full-width values with dimmed leading zeros. During a stop the instruction pane explains the next decoded instruction and shows register results from the last step. The expandable R8–R15 group makes room for this pane. Expand a register to inspect its smaller parts. Double-click a value or a writable memory byte to edit it while paused.
- **Flags** (x86-64 and ARM) lists individual bits and their meanings. **Details** shows the selected instruction, its bytes, and register changes from the last step. The available explanations come from the built-in instruction reference.
- **Focus** keeps the editor and terminal visible and hides the inspector even during a stop. Exit Focus to return to the previous layout. On narrow screens use Editor, CPU and Output to switch views.

| Shortcut | Action |
|---|---|
| Ctrl+Enter | Reassemble and run |
| Ctrl+Shift+Enter | Toggle Focus |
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

Generation checks the CPU routes, all three workers, valid WASM binaries, notices and the absence of test entry points. The preview serves the static app at http://127.0.0.1:4174. Use HTTP or HTTPS for module workers and WebAssembly. For a static host such as Cloudflare Pages, the build command is `npm run generate` and the output folder is `.output/public`. Serve from the domain root with the correct MIME types for JS and WASM. No functions or server runtime are needed.

**Before public distribution**, review [dependencies and release obligations](docs/dependencies.md). In particular, the Unicorn and Keystone builds use GPLv2. The repository owner needs to decide licensing for the combined application and provide corresponding sources. Generating static files does not publish a site.

See [architecture](docs/architecture.md) for the flat-binary loader, memory layout, educational syscall ABI, performance limits and unsupported inputs. [Progress](PROGRESS.md) records verification and remaining issues.
