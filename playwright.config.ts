import { randomBytes, scryptSync } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const password = "test-only-not-a-real-password";
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 32, {
  N: 32768,
  r: 8,
  p: 3,
  maxmem: 64 * 1024 * 1024,
});

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: {
          executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
        },
      },
    },
  ],
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
    env: {
      ADMIN_PASSWORD_HASH: `scrypt:${salt.toString("base64url")}:${hash.toString("base64url")}`,
      AUTH_SECRET: randomBytes(32).toString("base64url"),
      DRAW_TOKEN_KEY: randomBytes(32).toString("base64url"),
    },
  },
});
