import { defineConfig } from "@playwright/test";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

const database = (process.env.CENT_TEST_DB ||= join(
  tmpdir(),
  "cent-qa-" + randomUUID() + ".sqlite",
));
const origin = "http://127.0.0.1:3127";
export default defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: 45000,
  reporter: "list",
  use: {
    baseURL: origin,
    channel:
      process.env.CENT_BROWSER_CHANNEL ||
      (process.platform === "win32" ? "msedge" : "chromium"),
    headless: true,
  },
  webServer: {
    command:
      "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3127",
    url: origin,
    reuseExistingServer: false,
    timeout: 60000,
    env: { CENT_DB_PATH: database },
  },
});
