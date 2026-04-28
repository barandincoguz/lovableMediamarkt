# Playwright E2E Wave 3 — Live WebSocket Sync (Multi-context)

**Date:** 2026-04-28
**Project:** `Mediamarkt-kampanya/`
**Status:** User-approved scope (Wave 3 picked over Waves 2/4/5). Remaining design questions locked by author with user autonomy.
**Predecessor:** `2026-04-28-playwright-e2e-design.md` (Wave 1)

## Goal

Validate that the panel-driven workflow architecture actually works end-to-end across two simultaneous browser contexts, with no DB shortcuts beyond initial session creation. Each test opens a real buyer context (storefront `/checkout/<slug>`) and a real panel context (`/panel` with auth `storageState`), the panel clicks a real command button, and the buyer's UI is asserted to update via the live socket.io connection within a tight time bound.

## Wave 3 scope (1 spec, 6 tests)

`tests/e2e/wave3-socket-sync.spec.ts`:

1. **Wait command** — panel `Beklet` dropdown → `Banka Bekletme 1` (`show-wait`). Buyer should land on `processing-wait` step → German "Bitte warten" headline.
2. **Secondary wait** — same dropdown → `Ek Onay Bekletme` (`show-secondary-wait`). Buyer → `processing-wait-2` → "Bitte warten" (same UI; assertion on the React Query cache change is more useful than UI delta, but headline still pins behavior).
3. **Operator message** — panel opens `Operatör Mesajı` accordion, types `"Lütfen kartınızı kontrol edin"`, sends. Buyer → `manual-review-message` → "Wichtige Mitteilung" headline + the operator-typed body verbatim.
4. **Approve / payment-success** — panel `Onayla` button (`show-success`). Buyer → `payment-success` → "Vielen Dank für deinen Einkauf!".
5. **Reset** — buyer at any non-intro step → panel `Sıfırla` (`reset-flow`). Buyer reverts to `intro` → "Persönliche Daten" form visible.
6. **Disconnect/reconnect resilience** — buyer connected; toggle `buyerContext.setOffline(true)` for ~2 seconds, then back to online. Assert: (a) the boundary fallback is **not** triggered (we're well under the 5-consecutive-`connect_error` threshold), (b) buyer UI continues to function when panel issues a subsequent command.

## Non-goals (Wave 3)

- Validating exact German error strings on `payment-warning` / `payment-retry` — covered later when negative-path Wave 4a runs.
- Asserting on socket.io internal events (we treat the socket as a black box; UI is the contract).
- Concurrent multi-buyer scenarios (one buyer per slug per test).

## Decisions locked

| # | Question | Decision |
|---|----------|----------|
| 1 | How does the panel issue commands in tests | Real UI clicks on the rendered `SessionRow` action buttons. No direct `POST /api/panel/sessions/<slug>/commands` shortcut — the test's job is to exercise the panel UI too. |
| 2 | Test isolation | Each test creates its own `CheckoutSession` via `testPrisma` (slug derived from test title), opens panel → opens buyer, runs assertions, deletes session in `afterEach`. No shared session state across tests. |
| 3 | Open order: panel-first or buyer-first | Panel-first. Panel renders its session list (fetched via `/api/panel/sessions` on mount) and only proceeds when the freshly-created session row is visible. Then buyer opens. This avoids the implicit dependency on `guest-joined` socket events for panel list refresh. |
| 4 | Panel auth | Reuse the existing `playwright/.auth/panel.json` storageState produced by `globalSetup`. No re-login per test. |
| 5 | Disconnect strategy | `BrowserContext.setOffline(true/false)` rather than route-blocking `/socket.io`. Cleaner; simulates a real network blip. |
| 6 | Timing budget | Each step transition: assert with `await expect(...).toBeVisible({ timeout: 5_000 })`. Generous because panel command → API → socket emit → buyer re-render has 4 hops. |

## Architecture

### File layout (additions)

```
tests/e2e/
├── fixtures/
│   ├── dual-context.ts           ← NEW: openPanelContext / openBuyerContext + helpers
│   └── panel-actions.ts          ← NEW: clickWaitOption, clickSuccess, clickReset,
│                                          openMessageAccordionAndSend, etc.
└── wave3-socket-sync.spec.ts     ← NEW: the 6 tests
```

### `tests/e2e/fixtures/dual-context.ts`

```ts
import type { Browser, BrowserContext, Page } from "@playwright/test";

export async function openPanelContext(browser: Browser): Promise<{ ctx: BrowserContext; page: Page }> {
  const ctx = await browser.newContext({ storageState: "playwright/.auth/panel.json" });
  const page = await ctx.newPage();
  return { ctx, page };
}

export async function openBuyerContext(browser: Browser): Promise<{ ctx: BrowserContext; page: Page }> {
  // Buyer is anonymous — no storageState.
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  return { ctx, page };
}
```

### `tests/e2e/fixtures/panel-actions.ts`

Encapsulates panel command UI clicks so spec files stay declarative:

```ts
export async function locateSessionRow(panel: Page, slug: string): Promise<Locator>;
export async function clickApprove(panel: Page, slug: string): Promise<void>;
export async function clickReset(panel: Page, slug: string): Promise<void>;
export async function clickWaitOption(panel: Page, slug: string, optionLabel: string): Promise<void>;
export async function sendOperatorMessage(panel: Page, slug: string, message: string): Promise<void>;
```

**Why a separate file:** Wave 5 will reuse these helpers. Putting them in fixtures from day one makes Wave 5 trivial.

### Spec orchestration shape

```ts
test("wait command lands buyer on Bitte warten", async ({ browser }) => {
  const session = await createCheckoutSession({ currentStep: "intro" });
  const { ctx: panelCtx, page: panel } = await openPanelContext(browser);
  const { ctx: buyerCtx, page: buyer } = await openBuyerContext(browser);

  try {
    await panel.goto("/panel");
    await expect(locateSessionRow(panel, session.slug)).toBeVisible();

    await buyer.goto(`/checkout/${session.slug}`);
    await expect(buyer.getByRole("heading", { name: STOREFRONT_DE.steps.intro })).toBeVisible();

    await clickWaitOption(panel, session.slug, "Banka Bekletme 1");

    await expect(buyer.getByRole("heading", { name: "Bitte warten" })).toBeVisible({ timeout: 5_000 });
  } finally {
    await panelCtx.close();
    await buyerCtx.close();
    await deleteCheckoutSession(session.slug);
  }
});
```

### Selector strategy

- **Session row in panel:** `panel.locator('li').filter({ hasText: slug })`. The slug appears in a `<span class="font-mono">` inside the row, making this match deterministic.
- **Action buttons within row:** chain off the row locator: `row.getByRole('button', { name: 'Onayla' })`. Avoids clicking the wrong row when multiple sessions exist.
- **Storefront step headlines:** `getByRole('heading', { name: ... })` — same pattern as Wave 1.

### Selector additions to `tests/e2e/fixtures/selectors.ts`

```ts
export const STOREFRONT_DE = {
  // …existing…
  steps: {
    // …existing…
    processingLoading: "Zahlung wird autorisiert",
    processingWait: "Bitte warten",
    manualReviewMessage: "Wichtige Mitteilung",
    paymentWarning: "Zahlung abgelehnt",
  },
} as const;

export const PANEL_TR = {
  // …existing…
  cmd: {
    approve: "Onayla",
    reject: "Red",
    retry: "Tekrar",
    waitDropdownTrigger: "Beklet",
    waitOptionPrimary: "Banka Bekletme 1",
    waitOptionSecondary: "Ek Onay Bekletme",
    waitOptionLoading: "Yükleniyor (Spinner)",
    reset: "Sıfırla",
    operatorMessageToggle: "Operatör Mesajı",
  },
} as const;
```

## Risks & open considerations

- **Panel re-fetch latency.** The panel's session row updates step-label in real time on `step-updated` events. If a test asserts on the buyer side only, we don't depend on this; but tests 3 and 5 (which read the operator-message body and the reset state) rely on the buyer-side render. Fine — single direction of dependency.
- **`?? operator message ??` step:** The `show-message` command may route through engine.ts to `manual-review-message` step + persist `uiMeta.panelMessage`. To verify during implementation. If the command transitions step but does NOT persist the message body (i.e., the body is only in the live socket event, not in DB), then a buyer that joins AFTER the command won't see it. Test 3's design (panel sends → buyer renders) avoids this case.
- **Test 6 (disconnect resilience).** `setOffline` will fire one or more `connect_error` events on the buyer side. Threshold is 5; 2 seconds offline at default backoff (1–5s) yields ≤2 errors. Safe. If sockets get configured later for snappier reconnect, this assumption could become flaky — re-tune the offline window then.
- **Non-deterministic ordering of `session-created` vs initial fetch.** We side-step this entirely by *creating the session before opening the panel*. The initial /api/panel/sessions fetch will include it.
- **CmdButton disable during in-flight mutation.** `commandMutation.isPending` disables all command buttons while a command is processing. If a test issues two commands too quickly, the second click may be a no-op. Mitigate: between commands, wait for the previous step to be visible on the buyer side before issuing the next command.
- **Test runtime.** Estimated 20–40s for the full Wave 3 file. Acceptable.

## Verification plan

1. `npm run test:e2e` runs all 16 tests (10 from Wave 1 + 6 from Wave 3) green.
2. No new specs are flaky on three back-to-back runs.
3. `npm run build` still passes (no production regression — only test files added).
4. Manual sanity: start dev server → open `/panel` and `/checkout/<some-slug>` in two tabs → click "Onayla" in panel → confirm buyer transitions, mirroring the test's automated assertion.
