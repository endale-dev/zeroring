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
    cpu: Emulator<string>,
    program: Program,
    output: Uint8Array[],
    length: number,
    arm?: "arm" | "arm64",
  ) {
    const [id, arg0, arg1, arg2, pc, readId, writeId, exitId, groupId] =
      arm === "arm64"
        ? (["X8", "X0", "X1", "X2", "PC", 63n, 64n, 93n, 94n] as const)
        : arm === "arm"
          ? (["R7", "R0", "R1", "R2", "PC", 3n, 4n, 1n, 248n] as const)
          : (["RAX", "RDI", "RSI", "RDX", "RIP", 0n, 1n, 60n, 231n] as const);
    const number = cpu.read(id),
      fd = cpu.read(arg0),
      buffer = Number(cpu.read(arg1)),
      requested = cpu.read(arg2);
    const next = cpu.read(pc) + BigInt(length);
    let result = 0n,
      exit: number | undefined;
    if (number === exitId || number === groupId) exit = Number(fd & 255n);
    else if (number === readId || number === writeId) {
      const read = number === readId;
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
          ". Available calls are read (" +
          readId +
          "), write (" +
          writeId +
          "), exit (" +
          exitId +
          ") and exit_group (" +
          groupId +
          ").",
      );
    if (!arm) {
      cpu.write("RCX", next);
      cpu.write("R11", cpu.read("RFLAGS"));
    }
    cpu.write(pc, next);
    if (exit === undefined) cpu.write(arm ? arg0 : "RAX", result);
    return { waiting: false, exit };
  }
}
