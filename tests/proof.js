// Run inside Chromium with the vendors' browser scripts loaded.
globalThis.prove = async function prove() {
  const errors = [];
  const nasm = await createNasm({
    locateFile: () => "/nasm/nasm.wasm",
    printErr: (s) => errors.push(s),
  });
  nasm.FS.writeFile(
    "test.asm",
    "bits 64\nmov rax, 0xFEDCBA9876543210\ninc rax\nmov [0x401000], rax\njmp $\n",
  );
  nasm.callMain(["-f", "bin", "-l", "test.lst", "-o", "test.bin", "test.asm"]);
  if (errors.length) throw Error(errors.join("\n"));
  const code = nasm.FS.readFile("test.bin");
  const [uc, cs] = await Promise.all([
    MUnicorn(),
    MCapstone({ locateFile: () => "/runtime/capstone.wasm" }),
  ]);
  const cpu = new uc.Unicorn(uc.ARCH_X86, uc.MODE_64);
  const decoder = new cs.Capstone(cs.ARCH_X86, cs.MODE_64);
  try {
    const rows = decoder.disasm(code, 0x400000);
    cpu.mem_map(0x400000, 8192, uc.PROT_ALL);
    cpu.mem_write(0x400000, code);
    const trace = [];
    let ip = 0x400000;
    for (let i = 0; i < 4; i++) {
      cpu.emu_start(ip, 0x402000, 0, 1);
      ip = Number(cpu.reg_read_i64(uc.X86_REG_RIP));
      trace.push([
        ip,
        BigInt.asUintN(64, cpu.reg_read_i64(uc.X86_REG_RAX)).toString(16),
      ]);
    }
    return {
      trace,
      listing: nasm.FS.readFile("test.lst", { encoding: "utf8" }),
      bytes: [...code],
      decoded: rows.map((r) => r.mnemonic),
      memory: [...cpu.mem_read(0x401000, 8)],
    };
  } finally {
    cpu.close();
    decoder.close();
  }
};
