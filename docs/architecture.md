# Architecture and alternatives

[robalb/x86-64-playground](https://github.com/robalb/x86-64-playground) is a close existing static debugger. Inspection of its build and web assets showed a musl NASM ELF running inside patched Blink, with a broader Linux process environment. Forking would require replacing the UI framework, process model and debugger integration to isolate four calls. [LiveCodes](https://www.npmjs.com/package/@live-codes/assembly-wasm) uses Keystone, which does not supply NASM's preprocessor or listings. [Tweetx86](https://github.com/AntoineViau/tweetx86) targets DOS and documents an Emscripten build. [Iced-x86](https://www.npmjs.com/package/iced-x86) was also considered for rich instruction metadata. The prebuilt Capstone package met the decoding needs in the proof without a custom Rust build. The [WorkbenchNP2 NASM port](https://github.com/uraraworks/WorkbenchNP2/tree/0a35a8c37c0c4e1466749b590dd3268567e85c3f/toolchain/nasm-wasm) provided a small, inspectable build script and access to map and listing files. The browser proof verified the individual tools before the application was built.

## Execution boundary

The static Nuxt client uses Vue components for presentation, Pinia for workspace and session state, and localStorage for source files, source breakpoints, tabs and preferences. The client creates one module worker per assembly and terminates the previous worker. Reopening a session assembles the active file without running it. Stop destroys the worker. Reset rebuilds from source. No server compiles or executes code.

1. `engine/native.ts` loads pinned factories on demand from the same origin. `scripts/runtime.mjs` adds ESM exports and copies licenses at install. Monaco and its editor worker are isolated in SourceEditor and the NASM language adapter. Console owns xterm and its fit addon.
2. `engine/assembler.ts` starts a new NASM process in an Emscripten in-memory filesystem for each file. A seven-line prologue selects 64-bit mode, origin and section alignment. NASM resolves symbols, expressions, preprocessing and relative addressing. `-f bin` keeps the image inspectable without implementing ELF relocations, external linking or Linux startup. The [NASM bin map](https://www.nasm.us/doc/nasm09.html) supplies section extents and symbol addresses. Listing offsets refer to the current section. Only .text offsets become source lines. We subtract the prologue length from line numbers and diagnostics.
3. Capstone performs a linear x86-64 sweep. The decoder advances by instruction size and treats undecodable bytes as data. Only decoded instruction starts are eligible for execution. Standard NASM labels, constants, declarations, macros and the three conventional sections work within the image limits. Inline data in .text, overlapping instructions, custom sections, overridden origins, mode switches, includes and multi-file linking are outside the supported model. Macro expansions and repeated directives can lack a unique listing line. Address breakpoints remain available. Stick to 64-bit sources and place data outside .text.
4. Unicorn operates on actual bytes. A count of one and a stop address at the end of .text bound each call. In testing, a zero stop address allowed a WASM trap when translating past short code. REP iterations are grouped up to 65,536 iterations. The register adapter preserves BigInt bit patterns across the signed i64 interface. Numeric addresses are confined to the small guest map. Flags are the emulator's raw values. Undefined flags are not portable results.
5. The worker cooperatively yields after approximately 9 ms of work. It publishes at most about 25 periodic updates per second plus state transitions. Each snapshot carries current and prior registers, the last instruction, up to 100 recent addresses, a 1 KiB memory window, a 256-byte stack window and new output chunks. Run and Continue send a speed of zero for unrestricted batches. Run to cursor resolves the first instruction on the selected source line and sets a temporary address target for this run. Step Over tracks both the return address and original RSP. Execution pauses before a breakpoint and skips that breakpoint once on resume. Only Auto-step requests timed execution. At 1, 5 or 10 instructions per second the worker publishes each step. At 50 or 100 it groups updates. Speed changes reschedule the next tick in place. Pause cancels the pending tick and preserves the current CPU. The editor and disassembly use the last four executed addresses to color the path, with RIP taking precedence on repeated lines. History is observational. There is no reverse execution or inferred call tree.

## Address map

| Region | Mapping | Access |
|---|---|---|
| .text | 0x401000 through the actual code length, rounded up to pages | Read and execute |
| .data | Next 4096-byte boundary if present | Read and write |
| .bss | Next 4096-byte boundary after initialized sections if present | Read and write, zeroed |
| Stack | 0x7F0000 through 0x7FFFFF | Read and write, grows down from RSP 0x7FFFF0 |
| Other | Unmapped | Access faults |

The page allocator is explicitly cleared on reset. Padding in mapped pages is addressable, execution ends at the logical text boundary. The binary download includes file padding and initialized data. The machine code tab shows .text. No symbols or bss bytes are appended to the download.

## Educational Linux interface

The worker intercepts decoded SYSCALL instructions. RAX selects the service, with arguments in RDI, RSI, RDX, R10, R8 and R9. The four supported calls use at most three arguments. RCX receives the next RIP and R11 receives the user flags. The emulated return preserves user flags. There is no kernel privilege transition. See the [Linux syscall ABI](https://man7.org/linux/man-pages/man2/syscall.2.html) and [Intel architecture manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html) for the architectural context of the lessons.

- read (0) accepts fd 0. It waits for a line or EOF, encodes UTF-8 and keeps unread bytes. write (1) routes fds 1 and 2 into a common terminal. Transfers are bounded to 64 KiB and the current mapping. RAX returns the actual byte count or negative EBADF/EFAULT. EOF is sticky for the session.
- exit (60) and exit_group (231) end the session with the low eight status bits. Other services stop with an explicit diagnostic. Guest programs have no API for host files, networks, cookies, storage or JavaScript.
- Source length is checked at 131,072 JS code units. Imports are limited to 128 KiB. Maximum image span is 1 MiB, linear listing 4096 instructions, terminal output 1 MiB. Defaults are 100,000 instructions per machine and 30 seconds per run, configurable in Settings. An assembly timeout and a running-worker watchdog provide recovery. Image checks occur after assembly. Very large macros or directives can still consume significant WASM memory while compiling. This learning tool has not been audited for running hostile inputs.

## Reproduction

`npm run test:engine` uses a separate .engine-tests directory. The proof loads the original vendor scripts in a browser before running the modular adapter, worker and example suites. Production tests use generated assets served over loopback. Only Chromium-based Chrome has been verified here. The first editor load includes a large editor bundle and the chosen CPU's engine assets. Static hosting should enable compression and serve .wasm as application/wasm.

## CPU routing and RISC-V

The static build emits index pages at the root, /credits, /examples, /x86_64, /riscv, /arm and /arm64. The landing page defers loading the editor. The Nuxt build disables speculative chunk prefetch. The homepage trace uses fixed frames for one loop, verified against the native and RARS adapters in browser tests. Following a #sum link opens the matching local source file or creates an editable copy. The fragment is cleared so that a refresh preserves the user’s active file. Each CPU navigation creates an independent document and worker. Local files use zr.projects.v1 for x86-64 and zr.projects.riscv.v1 for RISC-V. The original x86 pipeline and memory map described above apply only to /x86_64.

The RISC-V worker creates a fresh RARS instance per assembly, selects RV64 and uses the RARS assembly profile. The simulator supplies the integer register file, decoded statements, source lines, instruction bytes and execution. The adapter supplies bounded batches, breakpoints, terminal handlers and memory windows. Step Over targets the return address of a decoded jal or jalr that links to ra, checking the stack pointer on return. Source breakpoints use the first instruction of a contiguous expansion. As on x86, stepping operates on one decoded instruction.

The inspector exposes PC and 32 integer registers. There is no x86 flags view, floating-point register view or CSR view on this route. Memory browsing covers assembled text, a 192 KiB data window at 0x10010000 and a 64 KiB stack window near the initial SP. The binary download contains the text section. Output is limited to 1 MiB. Programs use one source file and the RARS environment, with console I/O and no host file access, GUI or MIDI services. The address windows describe the UI, not the entire emulator map.

## ARM execution and terminal calls

The ARM32 and ARM64 routes use independent project keys `zr.projects.arm.v1` and `zr.projects.arm64.v1`. The shared debugger worker loads the selected Unicorn build, Keystone and Capstone. The ARM adapter sends a single little-endian source unit to Keystone at the text base. It consumes common declarations such as `.text` and `.global` locally. Entry is `_start`, then `main`, then the first instruction. Capstone decodes the text prefix. A32 and A64 use one four-byte instruction per source statement. Use one instruction per line, with optional labels. Thumb, mode switches, macros, separate sections and linking are outside this loader.

Place read-only data after the instructions using `.ascii`, `.asciz`, `.byte`, `.short`, `.word` or `.long`. The flat image includes these bytes. Execution stops at the end of the instruction prefix. The writable stack is 64 KiB. Step Over uses the instruction after a link branch and the original stack pointer. The inspector shows integer registers, PC, SP and the N, Z, C and V flags. Vector and floating-point registers are omitted.

Use `svc #0` for the following educational Linux calls. Return values go in the first argument register. The terminal accepts stdin, stdout and stderr only.

| Target | Number | Arguments | read | write | exit | exit_group |
|---|---|---|---|---|---|---|
| ARM32 | r7 | r0, r1, r2 | 3 | 4 | 1 | 248 |
| ARM64 | x8 | x0, x1, x2 | 63 | 64 | 93 | 94 |
