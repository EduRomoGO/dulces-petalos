import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

const sessionDirectory = process.env.VERIFY_SESSION_DIRECTORY;
if (!sessionDirectory) {
  throw new Error("Start the session with: npm run -s verify -- launch");
}

export default defineConfig({
  testDir: ".",
  testMatch: "session.ts",
  // The session lasts until the stop command.
  timeout: 0,
  outputDir: path.join(sessionDirectory, "playwright"),
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    actionTimeout: 5_000,
    navigationTimeout: 15_000,
  },
});
