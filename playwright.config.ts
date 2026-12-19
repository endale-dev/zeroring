import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "browser.spec.ts",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    channel: process.env.CHROME || undefined,
  },
  webServer: {
    command: "sirv .output/public --port 4173 --host 127.0.0.1",
    port: 4173,
  },
});
