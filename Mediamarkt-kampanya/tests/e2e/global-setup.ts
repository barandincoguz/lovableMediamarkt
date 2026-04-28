import { execSync } from "child_process";
import { request } from "@playwright/test";
import { mkdirSync } from "fs";
import path from "path";

const TEST_DB_URL = "file:./test.db";
const AUTH_DIR = "playwright/.auth";
const BASE_URL = "http://127.0.0.1:3000";

export default async function globalSetup() {
  const env = { ...process.env, DATABASE_URL: TEST_DB_URL };

  // 1. Ensure Prisma client is generated (no-op if up to date).
  execSync("npx prisma generate", { env, stdio: "inherit" });

  // 2. Push schema to test.db (creates the file if missing).
  execSync("npx prisma db push --skip-generate --accept-data-loss", {
    env,
    stdio: "inherit",
  });

  // 3. Seed it. The seed script is idempotent (upsert) so re-runs are safe.
  execSync("npx tsx prisma/seed.ts", { env, stdio: "inherit" });

  // 4. Wipe any CheckoutSessions accumulated from prior test runs. We don't
  //    care about isolation between specs in the same run (per design spec)
  //    but stale data across runs pollutes the panel UI and screenshots.
  //    Cascade FKs handle dependent rows.
  const { PrismaClient } = await import("@prisma/client");
  const cleaner = new PrismaClient({
    datasources: { db: { url: TEST_DB_URL } },
  });
  await cleaner.checkoutSession.deleteMany({}).catch(() => null);
  await cleaner.$disconnect();

  // 5. Acquire panel auth cookie for the chromium-panel project. webServer
  //    has been booted by Playwright before globalSetup runs.
  const ctx = await request.newContext({ baseURL: BASE_URL });
  const password = process.env.PANEL_PASSWORD ?? "sero123";
  const res = await ctx.post("/api/panel/auth/login", { data: { password } });
  if (!res.ok()) {
    throw new Error(
      `Panel login failed during globalSetup: ${res.status()} ${await res.text()}`,
    );
  }

  mkdirSync(AUTH_DIR, { recursive: true });
  await ctx.storageState({ path: path.join(AUTH_DIR, "panel.json") });
  await ctx.dispose();
}
