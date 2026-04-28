import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const TEST_DB_URL = "file:./test.db";

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium-anon",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: ["**/panel-*.spec.ts"],
    },
    {
      name: "chromium-panel",
      use: {
        ...devices["Desktop Chrome"],
        storageState: "playwright/.auth/panel.json",
      },
      testMatch: ["**/panel-*.spec.ts"],
    },
  ],
  webServer: {
    command: "npm run dev",
    // Use /panel-login as the readiness probe — it's a purely static client
    // route (no DB reads) so it returns 2xx before globalSetup has run
    // prisma db push against test.db.
    url: `${BASE_URL}/panel-login`,
    timeout: 90_000,
    reuseExistingServer: !process.env.CI,
    env: { DATABASE_URL: TEST_DB_URL },
  },
});
