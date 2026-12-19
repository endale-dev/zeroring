import type { Page } from "@playwright/test";
import type { Response, WorkerMessage } from "../engine/protocol";
export async function createEngine(page: Page) {
  await page.goto("/nasm/nasm.js");
  await page.evaluate(
    `window.cpu=new Worker('/runtime/worker.js',{type:'module'})`,
  );
  return (message: WorkerMessage) =>
    page.evaluate<Response, WorkerMessage>(
      (msg) =>
        new Promise((resolve, reject) => {
          const w = (window as unknown as { cpu: Worker }).cpu;
          w.onmessage = (e) => {
            if (e.data.snapshot?.status !== "Running") resolve(e.data);
          };
          w.onerror = (e) => reject(Error(e.message));
          w.postMessage(msg);
        }),
      message,
    );
}
export const run = {
  type: "run",
  limits: { speed: 0, maxTime: 5000, maxSteps: 1000 },
  breaks: [],
} as const satisfies WorkerMessage;
