# Multi-Panel Live Session Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `CheckoutSession` mutations visible across every open panel browser in real time — both operator commands and customer step submits — by broadcasting a single new `session-updated` socket event to the `panel-observer` room.

**Architecture:** Add one new server-emitted socket event `session-updated` carrying `{ session: SessionView }` to `panel-observer`, fired alongside the existing room-targeted events from `/api/panel/sessions/[slug]/commands` and `/api/checkout-sessions/[slug]/steps/[stepKey]/submit`. `PanelDashboard.tsx` adds one listener that patches the React Query cache using the same shape its `commandMutation.onSuccess` already uses. Two new Playwright specs verify the multi-panel and headless-buyer scenarios.

**Tech Stack:** Next.js 14 route handlers, Socket.IO server emit + client listener, TanStack Query cache patching, Playwright multi-context tests.

---

## Background — what's broken

In `src/components/panel/PanelDashboard.tsx:380-384`:
```ts
const sessionsQuery = useQuery({
  queryKey: ["panel-sessions"],
  queryFn: fetchPanelSessions,
  refetchInterval: isSocketConnected ? false : 5000,
});
```

When the socket is connected, polling is **off**. The current panel-observer listeners (`session-created`, `guest-joined`, `session-deleted`, `log`) cover lifecycle events but not session content updates. Result:

- **Operator A** clicks "Onayla" — only A's panel updates (via `commandMutation.onSuccess` cache patch). **Operator B** sees stale data until it refreshes manually.
- **Customer** types into the address form / fills card data — `step-updated` reaches only `room-<slug>` (the customer's own browser). The panel's `DataChip` columns (Kart / Son / CVC / SMS) never receive the update over the socket; only HTTP polling can refresh them, and polling is disabled while the socket is up.

The fix is small in scope but high in value: one new server event, one new client listener, two new tests.

## File Structure

| Action | Path | Purpose |
|---|---|---|
| Modify | `src/app/api/panel/sessions/[slug]/commands/route.ts` | Emit `session-updated` to `panel-observer` after the existing room emit |
| Modify | `src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit/route.ts` | Same emit, after the existing room emit |
| Modify | `src/components/panel/PanelDashboard.tsx` | Add `session-updated` listener that patches the `["panel-sessions"]` cache |
| Modify | `tests/e2e/fixtures/selectors.ts` | Add `PANEL_TR.statusLabels` and `PANEL_TR.stepLabels` for the new tests |
| Create | `tests/e2e/multi-panel-sync.spec.ts` | Two-panel command sync test |
| Create | `tests/e2e/step-submit-broadcast.spec.ts` | Headless step-submit → panel chip update test |
| Modify | `CLAUDE.md` | Update the Socket Protocol table and the "polling fallback" note |

No new directories. No new dependencies.

## Conventions

- TDD strict: failing test → run → minimal impl → run → pass → commit. One commit per task.
- Each emit uses optional chaining (`io?.to(...)`) to match existing pattern.
- Reuse the `setQueryData` patcher shape from `PanelDashboard.tsx:461-468` (`commandMutation.onSuccess`) — do **not** factor into a helper; one inline copy keeps the listener self-contained and matches the established code style in the file.
- Test files that open their own contexts (`openPanelContext`) follow the wave3 naming pattern — no `panel-*.spec.ts` prefix, so they run in `chromium-anon` like wave3 does.
- Never hand-edit `prisma/test.db` from a test — use the fixtures in `tests/e2e/fixtures/`.

---

## Task 1: Multi-panel command sync (TDD)

**Files:**
- Modify: `tests/e2e/fixtures/selectors.ts`
- Create: `tests/e2e/multi-panel-sync.spec.ts`
- Modify: `src/app/api/panel/sessions/[slug]/commands/route.ts:96-103`
- Modify: `src/components/panel/PanelDashboard.tsx:417` and `426`

- [ ] **Step 1.1: Add panel status & step label constants to selectors**

Open `tests/e2e/fixtures/selectors.ts` and add these keys to the existing `PANEL_TR` object (insert after the `cmd` block, before `errorBoundary`):

```ts
  statusLabels: {
    active:  "Aktif",
    waiting: "Beklemede",
    warning: "Uyarı",
    retry:   "Tekrar",
    success: "Başarılı",
  },
  stepLabels: {
    intro:               "Giriş",
    selectProvider:      "Ödeme Yöntemi",
    checkoutIdentity:    "Sipariş Doğrulama",
    paymentAuth:         "Ödeme Doğrulama",
    processingLoading:   "Yükleniyor",
    processingWait:      "Lütfen Bekleyin",
    processingWait2:     "İkinci Bekleme",
    manualReviewMessage: "Operatör Mesajı",
    paymentWarning:      "Uyarı",
    paymentRetry:        "Yeniden Dene",
    paymentSuccess:      "Başarılı",
  },
```

These must match `STATUS_LABELS` and `STEP_LABELS` in `PanelDashboard.tsx:34-54` exactly. (Note: `paymentWarning`'s step label "Uyarı" is the same string as the status label `warning`. That's intentional — the dashboard reuses the word.)

- [ ] **Step 1.2: Write the failing multi-panel test**

Create `tests/e2e/multi-panel-sync.spec.ts` with this content:

```ts
import { test, expect } from "@playwright/test";
import { PANEL_TR } from "./fixtures/selectors";
import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";
import { openPanelContext } from "./fixtures/dual-context";
import {
  clickApprove,
  locateSessionRow,
} from "./fixtures/panel-actions";

test.describe("Multi-panel: live session sync via panel-observer", () => {
  test("command from panel A reflects on panel B without manual refresh", async ({
    browser,
  }) => {
    const session = await createCheckoutSession({ currentStep: "intro" });
    const a = await openPanelContext(browser);
    const b = await openPanelContext(browser);
    try {
      await a.page.goto("/panel");
      await b.page.goto("/panel");

      // Both panels see the row.
      await expect(locateSessionRow(a.page, session.slug)).toBeVisible({
        timeout: 8_000,
      });
      await expect(locateSessionRow(b.page, session.slug)).toBeVisible({
        timeout: 8_000,
      });

      // B should currently show ACTIVE / Giriş.
      const rowB = locateSessionRow(b.page, session.slug);
      await expect(
        rowB.getByText(PANEL_TR.statusLabels.active, { exact: true }),
      ).toBeVisible();

      // Let socket transports upgrade. Mirrors wave3's settle window.
      await b.page.waitForTimeout(1_500);

      // A approves.
      await clickApprove(a.page, session.slug);

      // B's row should flip to SUCCESS / Başarılı within 5s, driven entirely
      // by the new session-updated socket event (polling is OFF on B because
      // its socket stays connected).
      await expect(
        rowB.getByText(PANEL_TR.statusLabels.success, { exact: true }),
      ).toBeVisible({ timeout: 5_000 });
    } finally {
      await a.ctx.close();
      await b.ctx.close();
      await deleteCheckoutSession(session.slug);
    }
  });
});
```

- [ ] **Step 1.3: Run the test and confirm it fails**

Run:
```bash
cd /Users/barandincoguz/Desktop/Mediamarkt-proje/Mediamarkt-kampanya
npx playwright test tests/e2e/multi-panel-sync.spec.ts --project=chromium-anon
```

Expected: FAIL. The "Başarılı" assertion times out at 5s because panel B never receives a session-updated event and polling is off.

- [ ] **Step 1.4: Add the server emit in the panel command route**

Open `src/app/api/panel/sessions/[slug]/commands/route.ts`. Locate lines 96-103:

```ts
    const sessionView = toSessionView(updatedSession);
    const io = getIO();
    io?.to(`room-${session.slug}`).emit("req-step", { session: sessionView });

    if (parsed.data.commandType === "reset-flow") {
      io?.to(`room-${session.slug}`).emit("session-reset", {
        session: sessionView,
      });
    }
```

Replace with:

```ts
    const sessionView = toSessionView(updatedSession);
    const io = getIO();
    io?.to(`room-${session.slug}`).emit("req-step", { session: sessionView });
    io?.to("panel-observer").emit("session-updated", { session: sessionView });

    if (parsed.data.commandType === "reset-flow") {
      io?.to(`room-${session.slug}`).emit("session-reset", {
        session: sessionView,
      });
    }
```

The new line goes immediately after the existing `req-step` emit, **before** the reset-flow conditional. This way every command emits exactly one `session-updated`, regardless of type.

- [ ] **Step 1.5: Add the panel listener**

Open `src/components/panel/PanelDashboard.tsx`. Locate lines 411-417 (the `socket.on(...)` block inside the panel-observer useEffect):

```ts
    socket.on("session-created", () => {
      playNotificationSound();
      queryClient.invalidateQueries({ queryKey: ["panel-sessions"] });
    });
    socket.on("guest-joined",    () => queryClient.invalidateQueries({ queryKey: ["panel-sessions"] }));
    socket.on("session-deleted", () => queryClient.invalidateQueries({ queryKey: ["panel-sessions"] }));
    socket.on("log", (log) => setLogs((prev) => [...prev.slice(-99), log]));
```

Insert a new handler before `socket.on("log", ...)`:

```ts
    socket.on("session-created", () => {
      playNotificationSound();
      queryClient.invalidateQueries({ queryKey: ["panel-sessions"] });
    });
    socket.on("guest-joined",    () => queryClient.invalidateQueries({ queryKey: ["panel-sessions"] }));
    socket.on("session-deleted", () => queryClient.invalidateQueries({ queryKey: ["panel-sessions"] }));
    socket.on("session-updated", (payload: { session?: SessionView }) => {
      const next = payload?.session;
      if (!next) return;
      queryClient.setQueryData(["panel-sessions"], (current: SessionView[] | undefined) => {
        if (!current) return [next];
        const idx = current.findIndex((s) => s.slug === next.slug);
        if (idx === -1) return [next, ...current];
        return current.map((s) => (s.slug === next.slug ? next : s));
      });
    });
    socket.on("log", (log) => setLogs((prev) => [...prev.slice(-99), log]));
```

Then locate the cleanup block at lines 419-427:

```ts
    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("rooms-info");
      socket.off("session-created");
      socket.off("guest-joined");
      socket.off("session-deleted");
      socket.off("log");
    };
```

Add the `session-updated` cleanup:

```ts
    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("rooms-info");
      socket.off("session-created");
      socket.off("guest-joined");
      socket.off("session-deleted");
      socket.off("session-updated");
      socket.off("log");
    };
```

`SessionView` is already imported at line 25. No new imports.

- [ ] **Step 1.6: Run the test and confirm it passes**

Run:
```bash
cd /Users/barandincoguz/Desktop/Mediamarkt-proje/Mediamarkt-kampanya
npx playwright test tests/e2e/multi-panel-sync.spec.ts --project=chromium-anon
```

Expected: PASS (1 test passed).

If it still fails: check that `chromium-anon` actually picks up the file (the `testIgnore: ["**/panel-*.spec.ts"]` config means the prefix matters — our file isn't `panel-*` so it's matched correctly). Check `playwright-report/` for trace.

- [ ] **Step 1.7: Run the full e2e suite to catch regressions**

Run:
```bash
cd /Users/barandincoguz/Desktop/Mediamarkt-proje/Mediamarkt-kampanya
npm run test:e2e
```

Expected: all existing tests still pass (wave3 socket sync is the most likely candidate to fail if the new emit accidentally interferes with buyer↔panel flow). The new `multi-panel-sync.spec.ts` also passes.

- [ ] **Step 1.8: Commit**

```bash
cd /Users/barandincoguz/Desktop/Mediamarkt-proje
git add Mediamarkt-kampanya/tests/e2e/fixtures/selectors.ts \
        Mediamarkt-kampanya/tests/e2e/multi-panel-sync.spec.ts \
        Mediamarkt-kampanya/src/app/api/panel/sessions/\[slug\]/commands/route.ts \
        Mediamarkt-kampanya/src/components/panel/PanelDashboard.tsx
git commit -m "feat(panel): broadcast session-updated to panel-observer on commands

Operator commands now emit session-updated to all open panels, not just
the room of the customer being steered. PanelDashboard adds a listener
that patches the panel-sessions cache via the same shape commandMutation
already uses on success.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: Step-submit broadcast (TDD)

**Files:**
- Create: `tests/e2e/step-submit-broadcast.spec.ts`
- Modify: `src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit/route.ts:127`

- [ ] **Step 2.1: Write the failing step-submit broadcast test**

Create `tests/e2e/step-submit-broadcast.spec.ts`:

```ts
import { test, expect } from "@playwright/test";
import { PANEL_TR } from "./fixtures/selectors";
import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";
import { openPanelContext } from "./fixtures/dual-context";
import { locateSessionRow } from "./fixtures/panel-actions";

test.describe("Step submit: live broadcast to panels (no buyer browser)", () => {
  test("intro submit by HTTP transitions panel row to Ödeme Yöntemi", async ({
    browser,
  }) => {
    const session = await createCheckoutSession({ currentStep: "intro" });
    const { ctx, page: panel } = await openPanelContext(browser);
    try {
      await panel.goto("/panel");
      const row = locateSessionRow(panel, session.slug);
      await expect(row).toBeVisible({ timeout: 8_000 });

      // Confirm starting step.
      await expect(
        row.getByText(PANEL_TR.stepLabels.intro, { exact: true }),
      ).toBeVisible();

      // Let the panel-observer socket settle before submitting.
      await panel.waitForTimeout(1_500);

      // Submit the intro step directly via HTTP — no buyer browser involved.
      // The panel context's request inherits its base URL; the storefront
      // submit endpoint is public, so cookies don't matter.
      const res = await panel.request.post(
        `/api/checkout-sessions/${session.slug}/steps/intro/submit`,
        {
          data: {
            rawInput: {
              firstName: "Test",
              lastName: "User",
              street: "Teststraße",
              houseNumber: "1",
              postalCode: "10115",
              city: "Berlin",
              email: "test@example.de",
            },
          },
        },
      );
      expect(res.ok()).toBe(true);

      // Without the new emit, the panel keeps showing "Giriş" forever
      // (socket is connected → polling is off). With the new emit,
      // the row flips to "Ödeme Yöntemi" within seconds.
      await expect(
        row.getByText(PANEL_TR.stepLabels.selectProvider, { exact: true }),
      ).toBeVisible({ timeout: 5_000 });
    } finally {
      await ctx.close();
      await deleteCheckoutSession(session.slug);
    }
  });
});
```

- [ ] **Step 2.2: Run the test and confirm it fails**

Run:
```bash
cd /Users/barandincoguz/Desktop/Mediamarkt-proje/Mediamarkt-kampanya
npx playwright test tests/e2e/step-submit-broadcast.spec.ts --project=chromium-anon
```

Expected: FAIL. The submit returns 200, but "Ödeme Yöntemi" never becomes visible because `step-updated` only goes to `room-<slug>` (no buyer is connected) and there's no panel-observer broadcast yet.

- [ ] **Step 2.3: Add the server emit in the step-submit route**

Open `src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit/route.ts`. Locate lines 125-130:

```ts
    const sessionView = toSessionView(updatedSession);
    const io = getIO();
    io?.to(`room-${session.slug}`).emit("step-updated", { session: sessionView });

    logger.info("Checkout step submitted", { slug: params.slug, step: params.stepKey, nextStep });
    return NextResponse.json(sessionView);
```

Replace with:

```ts
    const sessionView = toSessionView(updatedSession);
    const io = getIO();
    io?.to(`room-${session.slug}`).emit("step-updated", { session: sessionView });
    io?.to("panel-observer").emit("session-updated", { session: sessionView });

    logger.info("Checkout step submitted", { slug: params.slug, step: params.stepKey, nextStep });
    return NextResponse.json(sessionView);
```

- [ ] **Step 2.4: Run the test and confirm it passes**

Run:
```bash
cd /Users/barandincoguz/Desktop/Mediamarkt-proje/Mediamarkt-kampanya
npx playwright test tests/e2e/step-submit-broadcast.spec.ts --project=chromium-anon
```

Expected: PASS.

- [ ] **Step 2.5: Run the full e2e suite again**

Run:
```bash
cd /Users/barandincoguz/Desktop/Mediamarkt-proje/Mediamarkt-kampanya
npm run test:e2e
```

Expected: every spec passes — including the existing `checkout-flow.spec.ts` (which submits `intro` and asserts the buyer's view of `select-provider`) and `wave3-socket-sync.spec.ts`. The buyer sees `step-updated` exactly as before; we only added a parallel emit to a different room.

- [ ] **Step 2.6: Commit**

```bash
cd /Users/barandincoguz/Desktop/Mediamarkt-proje
git add Mediamarkt-kampanya/tests/e2e/step-submit-broadcast.spec.ts \
        Mediamarkt-kampanya/src/app/api/checkout-sessions/\[slug\]/steps/\[stepKey\]/submit/route.ts
git commit -m "feat(checkout): broadcast session-updated on step submit

Customer step submits now also emit session-updated to panel-observer,
so panel rows reflect data-chip changes (cardNumber, smsCode, etc.)
live without requiring socket disconnect to trigger polling.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 3: Update CLAUDE.md

**Files:**
- Modify: `CLAUDE.md` (repo root, lines describing the socket protocol)

- [ ] **Step 3.1: Patch the Socket Protocol table**

Open `/Users/barandincoguz/Desktop/Mediamarkt-proje/CLAUDE.md`. Locate the "Server → client" table (under "Real-time sync (Socket.IO + custom server)" section). The current row block is:

```
| `step-updated` | step submit route | `room-<slug>` | `{ session: SessionView }` |
| `req-step` | panel command route | `room-<slug>` | `{ session: SessionView }` |
| `session-reset` | panel command route, only on `reset-flow` | `room-<slug>` | `{ session: SessionView }` (extra event) |
| `session-created` | create session route | `panel-observer` | `{ slug }` (panel re-fetches the list) |
| `session-deleted` | delete session route | `panel-observer` | `{ slug }` |
```

Replace with (insert one new row, edit two existing rows for completeness):

```
| `step-updated` | step submit route | `room-<slug>` | `{ session: SessionView }` |
| `req-step` | panel command route | `room-<slug>` | `{ session: SessionView }` |
| `session-reset` | panel command route, only on `reset-flow` | `room-<slug>` | `{ session: SessionView }` (extra event) |
| `session-updated` | step submit route + panel command route | `panel-observer` | `{ session: SessionView }` (live cross-panel sync) |
| `session-created` | create session route | `panel-observer` | `{ slug }` (panel re-fetches the list) |
| `session-deleted` | delete session route | `panel-observer` | `{ slug }` |
```

- [ ] **Step 3.2: Patch the polling-as-fallback note**

Locate the paragraph that starts "**Polling is a fallback, not the default.**". The current text:

```
- `PanelDashboard`: `refetchInterval: isSocketConnected ? false : 5000` — only kicks in when sockets are dead.
```

Append a sentence so the bullet reads:

```
- `PanelDashboard`: `refetchInterval: isSocketConnected ? false : 5000` — only kicks in when sockets are dead. Live updates while the socket is up arrive via `session-updated` (panel ↔ panel sync) and lifecycle events (`session-created`, `guest-joined`, `session-deleted`).
```

- [ ] **Step 3.3: Patch the Buyer/Panel listener summary**

Locate the line:

```
**Panel listens for** `rooms-info`, `session-created`, `guest-joined`, `session-deleted`, `log`, plus `connect`/`disconnect`/`connect_error`.
```

Replace with:

```
**Panel listens for** `rooms-info`, `session-created`, `session-updated`, `guest-joined`, `session-deleted`, `log`, plus `connect`/`disconnect`/`connect_error`.
```

- [ ] **Step 3.4: Commit**

```bash
cd /Users/barandincoguz/Desktop/Mediamarkt-proje
git add CLAUDE.md
git commit -m "docs(claude): document session-updated socket event

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Out of scope — flagged for later

These came up during analysis but are deliberately not in this plan:

- **`panel-observer` join is unauthenticated.** Any client can `socket.emit("join-room", "panel-observer")` and start receiving `session-updated`, `session-created`, `guest-joined`, `session-deleted`, and `log` events. Mitigation would require validating the panel cookie on socket connection. Tracking-only: this plan does not change the existing security posture.
- **Echo to the originating panel.** The panel that sent the command receives both its own `commandMutation.onSuccess` cache patch and the broadcast `session-updated` event. Two `setQueryData` calls with the same payload — one extra render, no functional impact. Optimizing would require threading a sender-socket-id through the HTTP route, not worth it.
- **`session-created` payload is `{ slug }` while `session-updated` is `{ session }`.** Inconsistent shape. Aligning would let panels skip the invalidate fetch on creation, but would also mean leaking a freshly-created session payload to every panel — currently they re-fetch and authorization is centralized through the panel API. Leave as-is.

## Self-review (executed)

**Spec coverage:**
- "Multi-panel command sync" → Task 1.
- "Step-submit broadcast" → Task 2.
- "Documentation refresh" → Task 3.
- All three "out of scope" items above are explicit non-goals, documented inline.

**Placeholder scan:** none (no TBD/TODO/"similar to"/"add appropriate" patterns; every code block contains real code).

**Type consistency:**
- `SessionView` is the payload shape used in every emit and listener (already imported in `PanelDashboard.tsx:25`, `commands/route.ts:5`, `submit/route.ts:5`).
- `panel-observer` literal string matches existing usages at `commands/route.ts:80` (`session-created`), `[slug]/route.ts:48` (`session-deleted`), and `PanelDashboard.tsx:409` (`join-room`).
- `["panel-sessions"]` query key matches the existing key in `PanelDashboard.tsx:381`, `413`, `415`, `416`, `462`, `477`.
- Test selectors (`PANEL_TR.statusLabels.*`, `PANEL_TR.stepLabels.*`) are introduced in Step 1.1 and consumed in Steps 1.2 and 2.1.

No issues found.
