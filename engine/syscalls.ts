import { regionFor, type Program, type Emulator } from "./types";

export class LinuxIO {
  private queue = new Uint8Array();
  private eof = false;
  private written = 0;
  input(text: string, eof: boolean) {
    this.queue = new TextEncoder().encode(text);
    this.eof = eof;
  }
  invoke(
    cpu: Emulator,
    program: Program,
    output: Uint8Array[],
    length: number,
  ) {
    const number = cpu.read("RAX"),
      fd = cpu.read("RDI"),
      buffer = Number(cpu.read("RSI")),
      requested = cpu.read("RDX");
    const next = cpu.read("RIP") + BigInt(length);
    let result = 0n,
      exit: number | undefined;
    if (number === 60n || number === 231n) exit = Number(fd & 255n);
    else if (number === 0n || number === 1n) {
      const read = number === 0n;
      const count = Number(requested > 65536n ? 65536n : requested);
      const r = regionFor(program.regions, buffer);
      if (read ? fd !== 0n : fd !== 1n && fd !== 2n) result = -9n;
      else if (count) {
        if (!r || (read && r.name === ".text")) result = -14n;
        else {
          const n = Math.min(count, r.start + r.mapped - buffer);
          if (read) {
            if (!this.queue.length && !this.eof) return { waiting: true };
            const bytes = this.queue.slice(0, n);
            if (bytes.length) cpu.patch(buffer, bytes);
            this.queue = this.queue.slice(bytes.length);
            result = BigInt(bytes.length);
          } else {
            if (this.written + n > 1048576)
              throw Error("Terminal output limit reached (1 MiB).");
            output.push(cpu.memory(buffer, n));
            this.written += n;
            result = BigInt(n);
          }
        }
      }
    } else
      throw Error(
        "Unsupported educational Linux syscall " +
          number +
          ". Available calls are read (0), write (1), exit (60) and exit_group (231).",
      );
    cpu.write("RCX", next);
    cpu.write("R11", cpu.read("RFLAGS"));
    cpu.write("RIP", next);
    if (exit === undefined) cpu.write("RAX", result);
    return { waiting: false, exit };
  }
}
