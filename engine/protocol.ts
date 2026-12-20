import type {
  RegisterState,
  Register,
  Program,
  Instruction,
  Diagnostic,
} from "./types";
export type Status =
  | "Idle"
  | "Assembling"
  | "Ready"
  | "Running"
  | "Paused"
  | "Breakpoint"
  | "Waiting"
  | "Exited"
  | "Error"
  | "Stopped";
export interface Breakpoint {
  address: number;
}
export interface Limits {
  speed: number;
  maxSteps: number;
  maxTime: number;
}
export interface ExecutionSnapshot<R = RegisterState> {
  status: Status;
  regs: R;
  previous?: R;
  count: number;
  last?: Instruction;
  history: number[];
  exit?: number;
  diagnostics: Diagnostic[];
  output: Uint8Array[];
  stack: Uint8Array;
  stackBase: number;
  memory: Uint8Array;
  address: number;
}
export type Command = "run" | "step" | "over";
export type WorkerMessage =
  | { type: "assemble"; source: string; arm?: "arm" | "arm64" }
  | { type: "arm-register"; name: string; value: bigint }
  | { type: Command; limits: Limits; breaks: number[]; until?: number }
  | { type: "reset" | "pause" }
  | { type: "speed"; speed: number }
  | { type: "breaks"; breaks: number[] }
  | { type: "input"; value: string; eof: boolean }
  | { type: "rv-register"; index: number; value: bigint }
  | { type: "register"; name: Register; value: bigint }
  | { type: "memory"; address: number; value?: number }
  | { type: "search"; bytes: number[] };
export interface Response<R = RegisterState> {
  found?: number;
  program?: Program;
  snapshot?: ExecutionSnapshot<R>;
  errors?: Diagnostic[];
  notice?: string;
}
export interface ExecutionController {
  send(message: WorkerMessage): void;
  stop(): void;
}
