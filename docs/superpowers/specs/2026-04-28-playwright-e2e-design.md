# Playwright E2E Test Automation — Design (Wave 1)

**Date:** 2026-04-28
**Project:** `Mediamarkt-kampanya/`
**Status:** User-approved (abbreviated brainstorm — Option A scope confirmed, remaining decisions locked by author with user autonomy).

## Goal

Stop manual browser testing. Stand up a Playwright harness that runs against `npm run dev` (the existing custom Node server with socket.io), gives us regression coverage on the four highest-value flows, and is structured so a Wave 2 can add live-socket tests later without rework.

## Wave 1 scope (4 specs)

1. **`home-cart.spec.ts`** — homepage loads in German; user can add a sample product to the cart from the empty state; "Zur Kasse" button transitions to a checkout session URL.
2. **`panel-auth.spec.ts`** — `/panel-login` rejects an empty/wrong password (Turkish error), accepts the correct one, redirects to `/panel`, and `<PanelDashboard>` renders without crashing.
3. **`checkout-flow.spec.ts`** — DB-seeded checkout sessions render the correct UI for each major step (`intro`, `select-provider`, `payment-auth`, `payment-success`). Tests assert on visible German strings; they do **not** drive the live socket flow — instead they set `currentStep` directly via the Prisma client in a fixture.
4. **`error-boundaries.spec.ts`** — Force a render crash inside `CheckoutExperience` (German fallback shows; "Erneut versuchen" → "Seite neu laden" after 2 retries) and inside `PanelDashboard` (Turkish fallback; same retry escalation). Uses a dev-only `?__force_crash` query param gated to non-production.

## Non-goals (Wave 1)

- Live socket.io step transitions driven from a "panel" browser context. Deferred to Wave 2.
- Storefront step transitions (the dynamic OTP, manual-review, retry steps) driven by real socket events. Wave 2.
- CI integration. Provide a `test:e2e` npm script; wire CI later.
- Cross-browser. Chromium only for now (Firefox/WebKit can be added by extending `projects` in config).
- Test isolation between specs. Per user: DB messiness is acceptable while project is pre-production.
- Visual regression. Out of scope.

## Decisions locked

| # | Question | Decision |
|---|----------|----------|
| 1 | Scope of Wave 1 | Option A — 4 specs above. |
| 2 | DB strategy | Separate `prisma/test.db`. `globalSetup` runs `prisma db push` + seed against it; tests share that DB across the run (no per-spec reset). Gitignored. |
| 3 | Panel auth | Real `POST /api/panel/auth/login` once in `globalSetup` with the env's `PANEL_PASSWORD`. Resulting cookie saved to `playwright/.auth/panel.json` (gitignored). Reused via `storageState` on a `chromium-panel` project. |
| 4 | Browser matrix | Chromium only in Wave 1. |
| 5 | CI | Out of scope. Just `npm run test:e2e` locally. |
| 6 | Error-boundary crash trigger | Dev-only `src/lib/dev-crash-flag.ts` exporting `shouldForceCrashForTest()`. Gated on `NODE_ENV !== "production"` AND `?__force_crash` query param. Called from `CheckoutExperience` and `PanelDashboard`. Tree-shaken from production bundles by Next/Webpack constant folding on `process.env.NODE_ENV`. |

## Architecture

### File layout

```
Mediamarkt-kampanya/
├── playwright.config.ts                          ← NEW: config + webServer + projects
├── tests/
│   └── e2e/
│       ├── global-setup.ts                       ← NEW: prisma db push, seed, panel login → storageState
│       ├── fixtures/
│       │   ├── prisma.ts                         ← NEW: dedicated PrismaClient bound to test.db
│       │   ├── checkout.ts                       ← NEW: createCheckoutSession(slug, cart) + setStep(slug, step)
│       │   └── selectors.ts                      ← NEW: shared role/text selectors with German+Turkish copy
│       ├── home-cart.spec.ts                     ← NEW
│       ├── panel-auth.spec.ts                    ← NEW
│       ├── checkout-flow.spec.ts                 ← NEW
│       └── error-boundaries.spec.ts              ← NEW
├── playwright/                                   ← created at run time
│   └── .auth/panel.json                          ← gitignored
├── src/lib/dev-crash-flag.ts                     ← NEW
├── src/components/checkout/CheckoutExperience.tsx ← MODIFIED: 1 line added (dev-gated)
├── src/components/panel/PanelDashboard.tsx       ← MODIFIED: 1 line added (dev-gated)
├── prisma/test.db                                ← created by globalSetup, gitignored
├── package.json                                  ← MODIFIED: 1 dep + 2 scripts
└── .gitignore                                    ← MODIFIED: + test.db, /playwright/.auth/, /test-results/
```

### `playwright.config.ts`

```ts
import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const TEST_DB_URL = "file:./test.db"; // resolved relative to prisma/

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  fullyParallel: false,             // sqlite + shared DB → serial is safer in Wave 1
  retries: 0,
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
      testIgnore: ["**/panel-*.spec.ts"], // panel tests need storageState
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
    url: BASE_URL,
    timeout: 90_000,
    reuseExistingServer: !process.env.CI,
    env: { DATABASE_URL: TEST_DB_URL },
  },
});
```

### `tests/e2e/global-setup.ts`

```ts
import { execSync } from "child_process";
import { request } from "@playwright/test";
import { writeFileSync, mkdirSync } from "fs";
import path from "path";

const TEST_DB_URL = "file:./test.db";
const AUTH_DIR = "playwright/.auth";

export default async function globalSetup() {
  // 1. Build/refresh test.db schema
  execSync("npx prisma db push --skip-generate", {
    env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    stdio: "inherit",
  });

  // 2. Seed it
  execSync("npx tsx prisma/seed.ts", {
    env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    stdio: "inherit",
  });

  // 3. Boot a transient browser request context, log into the panel,
  //    save the cookie storageState. (webServer is already up by now.)
  const ctx = await request.newContext({ baseURL: "http://127.0.0.1:3000" });
  const res = await ctx.post("/api/panel/auth/login", {
    data: { password: process.env.PANEL_PASSWORD ?? "sero123" },
  });
  if (!res.ok()) throw new Error(`Panel login failed: ${res.status()}`);

  mkdirSync(AUTH_DIR, { recursive: true });
  await ctx.storageState({ path: path.join(AUTH_DIR, "panel.json") });
  await ctx.dispose();
}
```

### `tests/e2e/fixtures/prisma.ts`

```ts
import { PrismaClient } from "@prisma/client";

// Pinned to test.db regardless of ambient DATABASE_URL — keeps tests
// independent of how the dev server was launched.
export const testPrisma = new PrismaClient({
  datasources: { db: { url: "file:./prisma/test.db" } },
});
```

### `tests/e2e/fixtures/checkout.ts`

Two helpers:

- `createCheckoutSession({ slug?, cart?, currentStep? })` — direct `testPrisma.checkoutSession.create(...)` with sensible defaults. Returns the persisted row.
- `setStep(slug, step)` — `testPrisma.checkoutSession.update({ where: { slug }, data: { currentStep: step } })`.

This is the lever that makes the checkout-flow spec fast and deterministic without driving the live socket.

### `src/lib/dev-crash-flag.ts`

```ts
export function shouldForceCrashForTest(): boolean {
  if (typeof window === "undefined") return false;
  if (process.env.NODE_ENV === "production") return false;
  return new URLSearchParams(window.location.search).has("__force_crash");
}
```

Used at the top of `CheckoutExperience` and `PanelDashboard`:

```tsx
if (shouldForceCrashForTest()) {
  throw new Error("Forced crash via ?__force_crash (dev-only)");
}
```

**Why permanent (not temporary like before):** Production bundles are built with `NODE_ENV=production`, so Webpack's constant folding inlines `false` and the entire branch (including the helper call) is dead-code eliminated. The added cost in the production bundle is **zero**. In dev/test it's a 4-character URL parameter that gives both Playwright and developers a reliable manual crash trigger.

### Test details

#### `home-cart.spec.ts` (chromium-anon)

- Visit `/`. Assert page heading or hero text in German is present.
- Visit `/checkout` (empty cart state initially). Assert empty-cart hero + "Zur Kasse" button is **not** present (or is disabled — depends on actual UI; spec asserts whichever).
- Click an `EmptyCart` sample-product button (a `data-testid="empty-cart-add-sample"` selector is added to that component). Assert cart count badge increments.
- Click "Zur Kasse". Assert URL transitions to `/checkout/<slug>` (regex match) and the step view header is visible.

#### `panel-auth.spec.ts` (chromium-panel — uses storageState)

- Spec splits in two: an **unauthenticated** sub-test (uses `test.use({ storageState: { cookies: [], origins: [] } })`) covering the login form (wrong password → Turkish error visible), and an **authenticated** sub-test that visits `/panel` and asserts `<PanelDashboard>` rendered (look for the panel logo + at least one Turkish chip label like `Aktif`/`Beklemede`).

#### `checkout-flow.spec.ts` (chromium-anon)

- `beforeEach`: `createCheckoutSession({ slug: "e2e-flow-<random>", currentStep: "intro" })`.
- Test 1 — `intro`: visit `/checkout/<slug>`. Expect German intro copy.
- Test 2 — `select-provider`: `setStep(slug, "select-provider")`, visit. Expect payment-method options.
- Test 3 — `payment-auth`: same pattern. Expect OTP input visible.
- Test 4 — `payment-success`: same pattern. Expect success heading.

The exact German strings to assert against will be lifted from `CheckoutExperience.tsx` during implementation and put into `tests/e2e/fixtures/selectors.ts` for one-place editing.

#### `error-boundaries.spec.ts`

- **Checkout crash** (chromium-anon): `createCheckoutSession({ slug, currentStep: "intro" })`, visit `/checkout/<slug>?__force_crash`. Assert German fallback (`Ein unerwarteter Fehler ist aufgetreten.`) is visible. Click "Erneut versuchen" twice. Assert button label flips to "Seite neu laden".
- **Panel crash** (chromium-panel): visit `/panel?__force_crash`. Assert Turkish fallback (`Beklenmeyen bir hata oluştu.`) is visible. Same retry-escalation check.

### `.gitignore` additions

```
prisma/test.db
prisma/test.db-journal
playwright/.auth/
test-results/
playwright-report/
```

### `package.json` additions

- Dev dependency: `@playwright/test`.
- Scripts:
  - `"test:e2e": "playwright test"`
  - `"test:e2e:ui": "playwright test --ui"` (interactive runner — useful while writing tests)

## Risks & open considerations

- **`fullyParallel: false`** is a deliberate Wave 1 choice. Sqlite + a single shared `test.db` would race under parallel test workers. Once we add per-test isolation (Wave 3, maybe never), parallelism can be flipped on.
- **`reuseExistingServer: !process.env.CI`** — locally, if the dev server is already up on `:3000` against the **dev DB**, Playwright will reuse it and our DATABASE_URL override won't apply. Document this in the script docstring: stop the dev server before `npm run test:e2e`, or use the `test:e2e:ui` runner which boots a clean child process via Playwright.
- **`prisma db push --skip-generate`** assumes `@prisma/client` is already generated in dev. If a fresh clone has never run `prisma generate`, the test command will fail with a confusing import error. Mitigation: add a defensive `npx prisma generate` step at the very top of `globalSetup`, but only if the client is missing (cheap check — try-import).
- **Dev-only crash flag** — the `process.env.NODE_ENV` constant-folding is reliable in Next 14 client bundles, but if a future bundler/config change ships, the helper would leak into prod. Mitigate by also checking a static guard at module load and `console.warn`-ing if the bundle is somehow production-built. Optional Wave-1 polish.
- **Storefront step copy may evolve.** Putting all expected German/Turkish strings in `tests/e2e/fixtures/selectors.ts` makes copy churn a one-file diff; do that from day one.

## Verification plan

After implementation:
1. `npm run build` still passes (no production regression from the dev-crash flag).
2. `npm run test:e2e` runs all 4 specs to green (Chromium only, ~15-30 seconds expected).
3. Force a temporary failure in one spec (e.g., wrong expected string) — confirm trace and screenshot are captured to `test-results/`.
4. Confirm `prisma/test.db` was created in `prisma/`, is gitignored, and the dev DB (`prisma/dev.db`) timestamp is unchanged after the run.
