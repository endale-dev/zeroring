import { assembler } from "../engine/assembler";
import { disassembler } from "../engine/disassembler";
import { emulator, registers } from "../engine/emulator";
import { load, type Unicorn, type Capstone } from "../engine/native";
export async function check() {
  const program = await assembler(
    disassembler(await load<Capstone>("capstone")),
  ).assemble(
    "section .data\nmsg dq 42\nsection .text\nnop\n_start: mov rax,[rel msg]\npush rax\npop rbx\nsection .bss\nbuf resb 8",
  );
  const cpu = emulator(await load<Unicorn>("unicorn"), program);
  const lines = program.instructions.map((i) => i.line);
  cpu.step();
  cpu.step();
  cpu.step();
  const { RAX, RBX, RFLAGS } = registers(cpu);
  cpu.close();
  return [lines, Number(RAX), Number(RBX), Number(RFLAGS), program.symbols.buf];
}
