# ZeroRing progress

Work in order through the numbered milestones below. The first unchecked item is current. Each entry records verification and outstanding constraints. See docs for dependency and design decisions.

- [x] 1. Isolated empty GitHub repository on main, strict Nuxt SPA, Tailwind, Pinia, testing toolchain. Checked manifest and configuration syntax. Lockfile added with the browser proof.
- [x] 2. Browser proof of concept. Chrome verified real bytes, BigInt, disassembly, memory and bounded stepping. Locked dependencies. See docs/dependencies.md for distribution requirements.
- [x] 3. Toolchain adapters. Chrome checked relative data, _start, push/pop, source lines and BSS. Use text end as translation limit.
- [x] 4. Worker and protocol. Verified Chrome worker step, 1000-instruction loop cap, reset and termination.
- [x] 5. Resizable workspace. Vue type check passed. Layout uses native grid and pointer capture with local preferences.
- [x] 6. Monaco. Verified Monaco and xterm browser smoke test and Vue types. Hover content follows in milestone 12.
- [x] 7. Controls and registers. Vitest verified signed, unsigned, AH and overflow. Vue types passed.
- [x] 8. Flags and disassembly. Chrome verified AH, zero extension, CF, ZF and conditional jumps.
- [x] 9. Memory and stack. Chrome verified mapped BSS, endian byte order, search and reset. Vue type check passed.
- [x] 10. System calls and terminal. Chrome verified UTF-8 partial read, EOF, write, exit, RCX and R11.
- [x] 11. Source debugging. Chrome tested variable widths, step over, interrupting a call, continue and diagnostic lines.
- [x] 12. Examples and reference. All 26 examples verified against real NASM and Unicorn in Chrome. Corrected Fontsource export paths.
- [x] 13. Local projects. Vitest checked restored files, breakpoint lines, duplicate names and deletion. Static app smoke test passed.
- [x] 14. Performance and safety. Verified memory faults, division, invalid opcode, unsupported calls, stack overflow, REP, EFAULT and lint.
- [x] 15. Themes and responsive polish. Static production app passed Chrome tests across 1366×768, 1920×1080 and 390×844. Fixed cross-region scrolling and verified input, stop, session restore and breakpoints.
- [x] 16. Verification and deployment. Passed strict Nuxt and worker type checks, lint, 2 Vitest tests, 45 Playwright engine tests and 3 Playwright UI tests. Verified static artifacts. Public deployment pending owner licensing decision.

- [x] 17. Pause, continue and color the executed path. F5 toggles execution. Default speed is 1/s unless saved. Verified live speed changes, paused CPU state, single steps, source and disassembly highlights and reset. Passed type checks, lint, static build, 2 unit tests, 4 UI tests and 6 targeted worker tests.

- [x] 18. Full-speed Run and Continue, Run to cursor, opt-in Auto-step and simplified panels. F5 ignores saved study speeds. Chrome verified pausing a full-speed loop, continuing to a new breakpoint, F4 inside a call, timed steps and the phone layout. Passed type checks, lint, static build verification, 2 unit tests, 46 engine tests and 6 UI tests.

- [x] 19. Editor-first layout, full-width output, live instruction details and temporary Focus mode. Chrome verified the 70/30 desktop split, resizing and reload, input during Focus, disassembly selection, CPU visibility, register changes and phone layout. Passed static verification, type checks, lint, 2 unit tests and 7 UI tests.

- [x] 20. CPU picker, separate /x86_64 and /riscv routes, top CPU switcher and RARS RV64 worker. Verified the package in a standalone Chrome proof before integration. All 10 UI cases passed across runs, including all six RV64 examples, 64-bit loads and stores, Step Over, I/O, execution limits and saved source isolation. Type checks, lint, 2 unit tests, static verification and HTTP checks for all three routes passed. The RISC-V inspector covers integer registers and bounded memory windows. See docs/architecture.md for limits.

- [x] 21. New vector logo, prerendered search and social metadata, ZeroRing Studio Tag Manager, credits and renamed GitHub remote. Checked generated HTML, canonical links, sitemap, one intercepted GTM request on the production hostname and no tag request on local navigation. Static verification, three targeted browser tests, type checks, lint and two unit tests passed.

- [x] 22. Added ARM32 and ARM64 to the CPU picker and editor switcher. Verified Keystone, Unicorn and Capstone in a standalone Chrome proof before integration. Both modes support breakpoints, terminal I/O, integer registers, flags and stepping. Added five examples per mode and Keystone and LLVM notices. All 13 Chrome UI tests, 46 engine tests, 2 unit tests, static checks, type checks and lint passed. See docs/architecture.md for the fixed-width A32 and A64 source format and restrictions.

- [x] 23. Replaced illustrated CPU cards with editor links and a step-through loop. Added /examples, per-CPU search copy, search and migration notes, and static checks for seven pages. Disabled editor prefetch and confirmed the 3.5 MB uncompressed JS chunk was absent from the landing page in Chrome. Checked widths from 320 to 1366 pixels and compared all four example traces to the debuggers. All 18 browser tests, two unit tests, lint, type checks and the static build passed. The public domain still serves the other ZeroRing app. See docs/search.md before replacing it.

- [x] 24. Removed the homepage loop trace, centered the CPU list and added four original SVG chip icons. The separate /examples guide still opens editable samples for all four CPUs. Checked both themes and five viewport widths from 320 to 1366 pixels. Seven targeted Chrome tests, static verification, type checks, lint and both unit tests passed.

- [x] 25. Replaced the Keystone link after confirming a permanent redirect to an unrelated gambling site. Verified all 21 upstream repositories and the remaining credits destinations. All 25 distinct links in the generated page returned HTTP 200 without redirects. The build checks external link destinations, and Chrome checks the project links and the Keystone and NASM repositories. Static generation, the targeted Chrome test, type checks, lint and two unit tests passed. Kept the original third-party notices intact.

## Remaining release work and known limits

- The application runs in the browser and can be previewed locally. No hosted service was provisioned. Public release still needs the owner's license decision and a complete source distribution. Review [dependencies](docs/dependencies.md).
- Verified in desktop Chrome including a narrow viewport. Other browsers and real touch devices remain unverified. The static build warns about large chunks and Nuxt sourcemap/cache-driver resolution on this Windows setup. The generated app runs without a server runtime.
- See [architecture](docs/architecture.md) for the single-file flat image, raw flags, mapping limitations, bounded history and worker timeouts. No arbitrary Linux ELF loading, kernel, reverse stepping, shared URLs or automatic stack unwinding.
- The dependency lock, browser tests and release commands in README.md are the handoff for subsequent changes.
