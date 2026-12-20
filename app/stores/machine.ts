import { rv, pc, arm } from "../target";
import { defineStore } from "pinia";
import type {
  Command,
  ExecutionSnapshot,
  Response,
  WorkerMessage,
  Status,
} from "../../engine/protocol";
import type { Program, Diagnostic } from "../../engine/types";
type Request = Command | "auto" | { line: number };
export const useMachine = defineStore("machine", () => {
  const found = shallowRef<{ address: number }>();
  const ui = useLayout(),
    p = useProject();
  const program = shallowRef<Program>(),
    snap = shallowRef<ExecutionSnapshot<Record<string, bigint>>>(),
    prior = shallowRef<ExecutionSnapshot<Record<string, bigint>>>();
  const status = ref<Status>("Idle"),
    text = ref(""),
    points = ref<number[]>([]);
  // Auto-step is an explicit action. Run and Continue never inherit its delay.
  const auto = ref(false);
  const tracing = computed(
    () =>
      status.value === "Paused" ||
      status.value === "Breakpoint" ||
      status.value === "Waiting" ||
      status.value === "Error" ||
      (status.value === "Running" && auto.value),
  );
  const running = computed(() => status.value === "Running");
  const paused = computed(() =>
    ["Paused", "Ready", "Breakpoint"].includes(status.value),
  );
  const busy = computed(
    () =>
      running.value ||
      status.value === "Assembling" ||
      status.value === "Waiting",
  );
  const instructions = computed(
    () => new Map(program.value?.instructions.map((i) => [i.address, i])),
  );
  const current = computed(() =>
    status.value === "Exited"
      ? undefined
      : instructions.value.get(Number(snap.value?.regs[pc])),
  );
  const recent = computed(
    () => new Set(tracing.value ? snap.value?.history.slice(-4, -1) : []),
  );
  const action = computed(() =>
    running.value
      ? "Pause"
      : status.value === "Paused" || status.value === "Breakpoint"
        ? "Continue"
        : status.value === "Exited"
          ? "Run again"
          : "Run",
  );
  function toggleRun() {
    if (running.value) send({ type: "pause" });
    else execute("run");
  }
  watch(
    () => ui.options.speed,
    (speed) => {
      if (auto.value && (running.value || status.value === "Waiting"))
        send({ type: "speed", speed });
    },
  );
  let worker: Worker | undefined,
    timer: ReturnType<typeof setTimeout>,
    decoder = new TextDecoder();
  function send(message: WorkerMessage) {
    worker?.postMessage(message);
  }
  function stop() {
    clearTimeout(timer);
    worker?.terminate();
    worker = undefined;
    auto.value = false;
    status.value = "Stopped";
    program.value = snap.value = prior.value = undefined;
    found.value = undefined;
    p.current = undefined;
  }
  function fail(errors: Diagnostic[]) {
    clearTimeout(timer);
    status.value = "Error";
    p.problems = errors;
    ui.bottom("Problems");
  }
  function assemble(after?: Request) {
    stop();
    status.value = "Assembling";
    p.problems = [];
    text.value = "";
    decoder = new TextDecoder();
    worker = rv
      ? new Worker(new URL("../../engine/riscv.worker.ts", import.meta.url), {
          type: "module",
        })
      : new Worker(new URL("../../engine/worker.ts", import.meta.url), {
          type: "module",
        });
    timer = setTimeout(() => {
      stop();
      fail([
        {
          message: "Assembly timed out. Check macro expansion and image size.",
        },
      ]);
    }, 15000);
    worker.onerror = (e) =>
      fail([{ message: e.message || "Worker failed to initialize." }]);
    worker.onmessage = ({
      data,
    }: MessageEvent<Response<Record<string, bigint>>>) => {
      clearTimeout(timer);
      if (data.errors) return fail(data.errors);
      if (data.snapshot?.status === "Running") {
        timer = setTimeout(() => {
          stop();
          fail([
            {
              message:
                "Execution worker stopped responding. Assemble to restart.",
            },
          ]);
        }, 8000);
      }
      if (data.found) found.value = { address: data.found };
      if (data.notice) ui.notify(data.notice);
      if (data.program) {
        program.value = data.program;
        prior.value = undefined;
        text.value = "";
      }
      const s = data.snapshot;
      if (!s) return;
      if (!data.program) prior.value = snap.value;
      snap.value = s;
      status.value = s.status;
      p.current = current.value?.line;
      p.problems = s.diagnostics;
      for (const chunk of s.output)
        text.value += decoder.decode(chunk, { stream: true });
      if (s.status === "Exited") text.value += decoder.decode();
      if (s.status === "Waiting") ui.bottom("Terminal");
      if (s.status === "Error") ui.bottom("Problems");
      if (after && data.program) {
        const mode = after;
        after = undefined;
        execute(mode);
      }
    };
    send({ type: "assemble", arm, source: p.file.source });
  }
  const breaks = computed(() => [
    ...points.value,
    ...(program.value?.instructions
      .filter(
        (i, k, all) =>
          i.line &&
          p.file.lines.includes(i.line) &&
          (!rv || all[k - 1]?.line !== i.line),
      )
      .map((i) => i.address) || []),
  ]);
  watch(breaks, (b) => {
    if (program.value) send({ type: "breaks", breaks: b });
  });
  function execute(request: Request) {
    if (busy.value) return;
    if (!paused.value) return assemble(request);
    const toCursor = typeof request === "object";
    const until = toCursor
      ? program.value?.instructions.find((i) => i.line === request.line)
          ?.address
      : undefined;
    if (toCursor && until === undefined) {
      ui.notify("No instruction on line " + request.line);
      return;
    }
    const { maxSteps, maxTime } = ui.options;
    auto.value = request === "auto";
    const speed = auto.value ? ui.options.speed : 0;
    const type = toCursor || request === "auto" ? "run" : request;
    send({
      type,
      until,
      limits: { speed, maxSteps, maxTime },
      breaks: breaks.value,
    });
  }
  watch(
    () => [p.file.id, p.file.source],
    () => {
      stop();
      status.value = "Idle";
      p.problems = [];
      points.value = [];
    },
  );
  return {
    auto,
    tracing,
    instructions,
    recent,
    action,
    toggleRun,
    found,
    status,
    program,
    snap,
    prior,
    current,
    text,
    running,
    busy,
    paused,
    stop,
    assemble,
    execute,
    send,
    points,
    breaks,
  };
});
