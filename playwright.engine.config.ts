import { defineConfig } from "@playwright/test";
import app from "./playwright.config";
export default defineConfig({
  ...app,
  testMatch: "**/*.spec.ts",
  testIgnore: "**/browser.spec.ts",
  webServer: {
    command: "sirv .engine-tests --port 4173 --host 127.0.0.1",
    port: 4173,
  },
});
