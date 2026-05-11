# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

The repo at `/Users/barandincoguz/Desktop/Mediamarkt-proje/` contains several MediaMarkt-related explorations. **Only `Mediamarkt-kampanya/` is active** — treat the others as read-only references:

- `Mediamarkt-kampanya/` — **active**. Next.js 14 + Socket.IO + Prisma. All work happens here.
- `amazon-kampajne-v2x/`, `Media-Markt-clone--main/` — earlier prototypes (Vite/React); reference only.
- `Mediamarkt-kampanya/checkout-charm-main/` — a separate Vite/Lovable mockup that was used to source UI patterns into `src/components/checkout/lovable/`. Excluded from `tsconfig.json`. Do not edit.
- `docs/superpowers/specs/` — design specs for completed work (error boundaries, Playwright e2e waves).
- `Mediamarkt-kampanya/MASTER_ARCHITECTURE_EXTRACTION.md` — a frozen architecture snapshot (Apr 2026). Useful for orientation; the live source under `src/` is authoritative.

All commands below run from `Mediamarkt-kampanya/` unless stated otherwise.

## Common commands

```bash
# First-time setup
npm install
cp .env.example .env                 # then edit DATABASE_URL / PANEL_PASSWORD
npm run prisma:generate
npm run prisma:migrate                # creates prisma/dev.db
npm run prisma:seed                   # idempotent upsert seed (24 products, 6 categories)

# Dev — runs the custom server.js (Next + Socket.IO on the same port)
npm run dev                           # http://127.0.0.1:3000

# Build / prod
npm run build && npm start

# E2E tests (Playwright). The webServer in playwright.config.ts boots `npm run dev`
# against test.db automatically; do not start the dev server first.
npm run test:e2e
npm run test:e2e:ui                   # interactive

# Run a single spec / test
npx playwright test tests/e2e/checkout-flow.spec.ts
npx playwright test -g "panel can send command"

# Reset Playwright DB after schema changes
rm prisma/test.db && npm run test:e2e
```

There is **no `lint` and no `typecheck` script**. If you need TS verification, run `npx tsc --noEmit` from `Mediamarkt-kampanya/`.

## Big picture

This is a dual-surface real-time checkout demo. Two browser audiences operate side by side, mediated by one Next.js process:

1. **Storefront** — German-language public shop (`/`, `/products/[slug]`, `/checkout`, `/checkout/[slug]`). The "customer" browses the catalog and walks through an 11-step payment flow. Cart state lives client-side in Zustand; once the customer "places the order" it gets snapshotted into a server-side `CheckoutSession`.
2. **Panel** — Turkish-language operator console (`/panel`, `/panel/products`). The operator sees every live `CheckoutSession` and steers each one with a small set of commands (approve, reject, retry, wait, message, reset). The customer's UI flips in real time.

The same Next.js process serves both, with `server.js` hosting Socket.IO alongside the Next handler.

### Two surfaces, two languages

- Storefront strings are **German**: `stepTitles` in `src/core/workflow/steps.ts`, button labels in `CheckoutExperience.tsx`, error fallback in `CheckoutErrorFallback.tsx`.
- Panel strings are **Turkish**: `STATUS_LABELS`, `STEP_LABELS` in `PanelDashboard.tsx`, error fallback in `PanelErrorFallback.tsx`, all server error responses under `/api/panel/*`.

**Never localize across the boundary.** Mixing them breaks the demo's narrative. Reference copy is centralized in `tests/e2e/fixtures/selectors.ts` (`STOREFRONT_DE`, `PANEL_TR`) — keep that in sync when copy churns.

**Within the storefront, voice register is `du`.** Once the customer enters a PSP modal (`BankSelectModal`, `RegionSelectModal`, `PSPFooter`), register flips to formal `Sie` — these surfaces represent Deutsche Bank speaking to the customer, not MediaMarkt. The modal frame is the boundary; do not localize across it. The Turkish panel is unaffected by this rule (panel is operator-internal, not customer-facing).

**Concretely:** error pages (`app/error.tsx`, `app/global-error.tsx`, `CheckoutErrorFallback`), product detail (`ProductDetailClient`), `PaymentMethodList`, and post-PSP checkout screens (`CheckoutExperience`'s success/retry/warning blocks) all use du-form. Only the three PSP modal files use Sie.

### The workflow engine is the spine

Every checkout is a row in `CheckoutSession` with a `currentStep` of type `WorkflowStep` (11 values, defined as a `const` tuple in `src/contracts/workflow.ts`). Two transition functions exist and **must stay in sync**:

| Source | Function | Where called |
|---|---|---|
| Customer clicks "next" | `getNextStepForSubmission(step)` | `POST /api/checkout-sessions/[slug]/steps/[stepKey]/submit` |
| Operator clicks a command | `applyPanelCommand(commandType)` → `{ nextStep, status }` | `POST /api/panel/sessions/[slug]/commands` |

Both live in `src/core/workflow/engine.ts`. If you add a step or command, update **all six**:

1. `src/contracts/workflow.ts` — add to `WORKFLOW_STEPS` or `PANEL_COMMANDS`.
2. `src/core/workflow/engine.ts` — add the transition.
3. `src/core/workflow/steps.ts` — add the German title.
4. `src/components/panel/PanelDashboard.tsx` — add the Turkish label (`STEP_LABELS` or button) and any UI affordance.
5. `src/components/checkout/CheckoutExperience.tsx` — add the step renderer block.
6. `tests/e2e/fixtures/selectors.ts` — add the test expectation if there's user-visible copy.

### Workflow state reference

Customer-driven submit transitions (`engine.ts:submitTransitions`):

```
intro              → select-provider
select-provider    → checkout-identity
checkout-identity  → payment-auth
payment-auth       → processing-loading
processing-loading → processing-wait
(any other step submitted → stays on same step)
```

Panel commands (`engine.ts:applyPanelCommand`) are **not gated by current step** — operators can fire any command from any state. Each maps to a `(nextStep, status)` pair:

| Command | nextStep | status |
|---|---|---|
| `show-loading` | `processing-loading` | ACTIVE |
| `show-wait` | `processing-wait` | WAITING |
| `show-secondary-wait` | `processing-wait-2` | WAITING |
| `show-warning` | `payment-warning` | WARNING |
| `show-retry` | `payment-retry` | RETRY |
| `show-success` | `payment-success` | SUCCESS |
| `show-message` | `manual-review-message` | ACTIVE |
| `reset-flow` | `intro` | ACTIVE |

`SessionStatus` is the Prisma enum (5 values: `ACTIVE`, `WAITING`, `WARNING`, `RETRY`, `SUCCESS`) — it drives the colored ribbon in the panel. `currentStep` (string) drives which UI fragment the customer sees.

### Validation surface

The *only* field-level validation in the workflow is on the `intro` step submit, which validates an address via `addressSchema` (`/submit/route.ts`): firstName, lastName, street, houseNumber, postalCode, city, email all required; email must parse. Bad input → 400 with `Geçersiz adres verisi` (Turkish — note the inconsistency with the German storefront).

All other step submits accept any `rawInput: Record<string, unknown>` and store it verbatim in `uiMeta.lastPayload`. Card number, CVC, expiry, SMS code are **stored as plaintext** and surfaced to the panel as `DataChip`s — by design, since this is a credential-collection demo. Do not add Luhn checks or expiry parsing; that defeats the demo.

The product-admin endpoints are the only place with proper Zod validation (`src/core/catalog/product-admin-validation.ts`): Eur prices coerced to cents, asset URLs required to be absolute or root-relative, gallery images split on commas.

### Real-time sync (Socket.IO + custom server)

`server.js` is the entrypoint for both `dev` and `start`. It boots Next, then attaches Socket.IO on `path: "/socket.io"`. The runtime singleton lives in `src/lib/socket-runtime.js` (CommonJS, intentionally — `server.js` requires it before Next is up). API routes reach the IO instance via the typed wrapper `src/lib/socket-server.ts` (`getIO()`).

**Rooms.**
- `room-<slug>` — joined by the customer browser viewing that checkout.
- `panel-observer` — joined by every panel browser to receive global lifecycle events.

**Event reference.**

Server → client (`io.to(...).emit(...)`):

| Event | Sent by | Targets | Payload |
|---|---|---|---|
| `step-updated` | step submit route | `room-<slug>` | `{ session: SessionView }` |
| `req-step` | panel command route | `room-<slug>` | `{ session: SessionView }` |
| `session-reset` | panel command route, only on `reset-flow` | `room-<slug>` | `{ session: SessionView }` (extra event) |
| `session-updated` | step submit route + panel command route | `panel-observer` | `{ session: SessionView }` (live cross-panel sync) |
| `session-created` | create session route | `panel-observer` | `{ slug }` (panel re-fetches the list) |
| `session-deleted` | delete session route | `panel-observer` | `{ slug }` |
| `guest-joined` | server.js on `join-room` from guest | `panel-observer` | `{ room, slug }` |
| `rooms-info` | server.js on every join/leave/disconnect | broadcast to all | `[{ room, clients: [{ id, type }] }]` |
| `log` | server.js for debug events | `panel-observer` | `{ timestamp, level, message, context }` |

Client → server (`socket.emit(...)`):

| Event | Sent by | Server behavior |
|---|---|---|
| `join-room` | both surfaces on mount | `socket.join(room)`; sets `socket.data.userType`; if guest, broadcasts `guest-joined` + log |
| `leave-room` | both surfaces on unmount | `socket.leave(room)` |
| `req-step` / `step-updated` / `session-reset` / `panel-message` | sometimes panel | server re-broadcasts to `room-<slug>` (currently unused by the panel UI; HTTP routes do the broadcasting) |

**Buyer listens for** `step-updated`, `req-step`, `session-reset`. The first two share a handler that just patches the React Query cache; reset additionally clears local payment/address form state. **Panel listens for** `rooms-info`, `session-created`, `session-updated`, `guest-joined`, `session-deleted`, `log`, plus `connect`/`disconnect`/`connect_error`.

**Polling is a fallback, not the default.** Both surfaces use TanStack Query as a safety net:
- `CheckoutExperience`: `refetchInterval: 6000` (always on).
- `PanelDashboard`: `refetchInterval: isSocketConnected ? false : 5000` — only kicks in when sockets are dead. Live updates while the socket is up arrive via `session-updated` (panel ↔ panel sync) and lifecycle events (`session-created`, `guest-joined`, `session-deleted`).

If you change socket payload shapes, also confirm the polled `SessionView` shape (`src/contracts/session.ts`) still satisfies both consumers. The buyer's `extractSession(payload)` accepts either `{ session }` or a bare `SessionView` for backwards compatibility.

**Connect-error escalation.** Both `CheckoutExperience` and `PanelDashboard` count consecutive `connect_error` events and call `showBoundary(err)` after 5 in a row (`FATAL_THRESHOLD = 5`, with default socket.io 1–5 s backoff that's ≈15–25 s of pure failure). Successful `connect` resets the counter.

### Data flow per request

```
Customer browser ──HTTP──▶ /api/checkout-sessions/.../submit ──▶ Prisma
                                                             ──▶ getIO().to("room-<slug>") emit step-updated
Operator browser ──HTTP──▶ /api/panel/sessions/[slug]/commands ──▶ Prisma
                                                                 ──▶ getIO().to("room-<slug>") emit req-step
                                                                 ──▶ (if reset-flow) emit session-reset
```

Every mutation also writes a `SessionEvent` (step submits) or `PanelCommandLog` (commands) row, plus upserts `PaymentState` with `processingState = nextStep` and `panelFlags.lastCommand`. These are append-only audit trails; nothing currently reads them.

### API surface

Public (no auth):

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/catalog` | Categories + 12 newest active products |
| GET | `/api/products/[slug]` | One product with category |
| POST | `/api/checkout-sessions` | Create session from cart; emits `session-created` to `panel-observer` |
| GET | `/api/checkout-sessions/[slug]` | Read session by slug |
| POST | `/api/checkout-sessions/[slug]/steps/[stepKey]/submit` | Customer step submit; validates `intro` only; emits `step-updated` |
| DELETE | `/api/checkout-sessions/[slug]` | **Panel-only** (cookie checked inline); emits `session-deleted` |

Panel-gated by `middleware.ts` (cookie `panel-auth-v1` = `authorized`):

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/panel/auth/login` | Validate password, set cookie. **Excluded from middleware** so unauthenticated calls can land. |
| POST | `/api/panel/auth/logout` | Clear cookie |
| GET | `/api/panel/sessions` | 20 most recent sessions |
| POST | `/api/panel/sessions/[slug]/commands` | Run a `PANEL_COMMANDS` enum command; emits `req-step` (+ `session-reset` for reset) |
| GET | `/api/panel/categories` | Categories for the product-admin dropdown |
| GET, POST | `/api/panel/products` | List / create products (Zod-validated) |
| GET, PATCH, DELETE | `/api/panel/products/[id]` | Read / update / delete; `?hard=true` permanently deletes vs. soft `isActive=false` |

Catch: `DELETE /api/checkout-sessions/[slug]` lives outside `/api/panel/*` so it's **not** covered by middleware. The route handler does its own cookie check inline. If you add another panel-only route outside the panel namespace, repeat that pattern; do **not** assume middleware coverage.

All routes set `runtime = "nodejs"` and `dynamic = "force-dynamic"` because they touch Prisma and/or cookies. Keep that — Edge runtime won't work.

### Authentication

Cookie-based, single shared password. The flow:

1. `POST /api/panel/auth/login` checks `password === getPanelPassword()` (env `PANEL_PASSWORD`, fallback `changeme-production-password`).
2. Sets `panel-auth-v1=authorized` (`httpOnly`, `sameSite: lax`, `secure` in prod).
3. `middleware.ts` matches `/panel/:path*` and `/api/panel/:path*`, lets `/api/panel/auth/login` through, and otherwise checks the cookie. Browser routes redirect to `/panel-login`; API routes return 401.
4. Server components additionally call `isPanelAuthorized()` from `src/lib/panel-auth.ts` to redirect; this is belt-and-braces with middleware.

The Playwright global setup logs in via the API and stores `playwright/.auth/panel.json`, used by the `chromium-panel` project.

### Layer boundaries

Imports go in one direction. Keep this:

- `src/contracts/` — pure types, no runtime deps. Imported by everything.
- `src/core/` — server-only business logic (Prisma, workflow rules, catalog). Imported by API routes and server components only. Never import from `@/components` or `@/storefront`.
- `src/lib/` — small utilities shared by both layers (prisma client, socket bridge, formatters, panel-auth constants, logger).
- `src/storefront/` — client-side data layer (API client `api.ts`, Zustand cart store, socket singleton, providers). Despite the name, **panel components also import from here** (`PanelDashboard` uses `fetchPanelSessions`, `sendPanelCommand`, `getSocketClient`).
- `src/components/` — presentational + client components. Subdirs: shadcn/ui in `ui/`, feature dirs (`checkout/`, `panel/`, `catalog/`, `auth/`, `common/`, `layout/`) and a few legacy SCSS-module dirs (see Dead Code below).
- `src/app/` — Next.js App Router. Server components fetch via `@/core/...`; client islands import from `@/storefront/...` and `@/components/...`.

The `@/*` alias maps to `src/*` (see `tsconfig.json`).

### Cart state

Persisted client-side via Zustand + localStorage under key `mediamarkt-cart-v1` (`src/storefront/state/cart-store.ts`). The cart is **never persisted server-side**; only when the customer creates a checkout session does the cart get snapshotted into `CheckoutSession.cartSnapshot` (JSON). After session creation, mutations to the local cart do not affect the in-flight session.

Free-shipping threshold is **€59** (5900 cents) and is computed in `CheckoutLauncher.tsx`; below that, `shipping = 499`. Hardcoded.

### Pricing & ratings are fake

`src/components/catalog/product-presentation.ts` uses a `Math.sin(seed)` PRNG to deterministically derive a star rating, review count, discount percentage, and "UVP" (RRP/old price) per product id. `CheckoutLauncher` repeats the same derivation locally for cart items. Same id → same fake numbers. There is no review system, and `priceInCents` in the DB is the *actual* price; the "UVP" displayed alongside is purely cosmetic.

### Error boundaries

`src/components/common/ErrorBoundary.tsx` wraps `react-error-boundary` with retry escalation: `MAX_RETRIES = 2`, after which `hasExhaustedRetries` flips and the fallback shows "Reload" instead of "Retry". Two contexts:

- `CheckoutErrorFallback` (German) — wraps `CheckoutExperience` in `app/checkout/[slug]/page.tsx` with `resetKeys: [params.slug]`.
- `PanelErrorFallback` (Turkish) — wraps `PanelDashboard` in `app/panel/page.tsx`.

Plus `src/app/error.tsx` (German, page-level) and `src/app/global-error.tsx` (German, root). Forced via `?__force_crash` only in dev — `src/lib/dev-crash-flag.ts` constant-folds to `false` in production bundles. The forced throw lives at the top of `CheckoutExperience` and `PanelDashboard`.

### Styling

Mixed system, intentionally:

- **Tailwind + shadcn/ui** for all current feature work (`checkout/`, `panel/`, `catalog/`, `common/`, `layout/`, `ui/`).
- **SCSS modules** (`*.module.scss`) for older legacy dirs (`Card/`, `CarouselBaner/`, `Footer/`, `ProductCategories/`, `TopDown/`, `auth/PanelLoginForm`, `panel/pages/`, `app/page.module.scss`). `next.config.js` prepends `src/styles/base.scss` to every SCSS file.

Tailwind picks up only `src/{app,components,panel,storefront}/**/*.{ts,tsx}` (see `tailwind.config.ts:content`). Adding a new top-level dir means updating that allowlist or the classes won't compile.

Custom tokens live in `src/styles/globals.css` as HSL CSS variables (`--mm-red`, `--mm-page-bg`, `--mm-text`, `--mm-success`, etc.) and are mapped to Tailwind colors (`bg-mm-red`, `text-mm-text-muted`) in `tailwind.config.ts`. The brand red is `hsl(0 100% 45%)`. There's also a separate set of legacy SCSS color vars in `src/styles/base.scss` (`$header-color`, `$btn-primary`, etc.) that are **not** kept in sync with the Tailwind tokens.

Match the convention of the file you're editing rather than mixing.

### Dead / legacy code

These files exist but are not wired into any active route. Treat them as deletion candidates rather than examples to copy:

- `src/panel/pages/` — exports a `panelPages: PanelPageDefinition[]` array (wait/warning/retry/success/message/reset). Nothing imports it. The live panel command UI is inline in `PanelDashboard.tsx`.
- `src/components/Card/`, `src/components/CarouselBaner/`, `src/components/ProductCategories/` — older SCSS-module components, not referenced by any current page. (The current homepage uses `ProductRail` instead of `ProductCategories`.)
- `src/components/checkout/lovable/Header.tsx` — unused (`CheckoutLauncher` uses `StoreHeader`). The other `lovable/` components — `CartItem`, `EmptyCart`, `OrderSummary` — *are* used.
- `src/hooks/use-toast.ts` and `src/components/ui/use-toast.ts` — vendored shadcn toast that conflicts with the actually-used `sonner` toast. Search the codebase before importing — `import { toast } from "sonner"` is the active path.
- `src/components/Footer/` and `src/components/TopDown/` — *still in use* by `app/checkout/page.tsx` and `app/products/[slug]/page.tsx`. Don't delete.

## E2E testing

Tests live in `Mediamarkt-kampanya/tests/e2e/`. Two Playwright projects:

- `chromium-anon` — default; panel-* specs ignored.
- `chromium-panel` — uses `playwright/.auth/panel.json`; only matches `**/panel-*.spec.ts`.

`tests/e2e/global-setup.ts` runs on every run: `prisma generate` → `prisma db push` against `test.db` → seed (idempotent upsert) → wipe leftover `CheckoutSession` rows → POST `/api/panel/auth/login` to acquire and store the panel cookie. The `webServer` config in `playwright.config.ts` boots `npm run dev` with `DATABASE_URL=file:./test.db` and uses `/panel-login` as the readiness probe (a static client route that doesn't hit Prisma — so it's 2xx before `globalSetup` runs `db push`).

Specs run **serially** (`fullyParallel: false, workers: 1`) — they share the dev server and DB. Don't add parallelism without coordinating cleanup. Cleanup convention: each test creates its own session via `tests/e2e/fixtures/checkout.ts:createCheckoutSession()` and deletes it in `afterEach` / `finally`. Schema cascades clean up dependent rows.

`tests/e2e/fixtures/dual-context.ts` opens two `BrowserContext`s — `openPanelContext` (with stored auth) and `openBuyerContext` (anonymous) — for the dual-surface socket sync tests in `wave3-socket-sync.spec.ts`. The wave-3 setup intentionally mounts panel before buyer (`Panel-first per spec`), then waits 1.5s for socket transport upgrade before issuing commands.

Selectors are centralized in `tests/e2e/fixtures/selectors.ts` (`STOREFRONT_DE`, `PANEL_TR`). Update there when copy churns instead of grepping specs.

## Conventions worth knowing

- **Money is always `priceInCents: Int` in EUR.** Format via `formatCurrencyFromCents` in `src/lib/format.ts` (uses `Intl.NumberFormat("de-DE", "EUR")`). Never store floats. The product-admin Zod schema uses a public-facing `priceEur` field that's coerced to cents server-side.
- **Slugs, not IDs, in URLs.** `Product`, `Category`, `CheckoutSession` all expose a unique `slug`. Routes are `/products/[slug]`, `/checkout/[slug]`, `/api/checkout-sessions/[slug]`. The product-admin service auto-generates slugs via `slugify()` (handles Turkish + German diacritics: ç,ğ,ı,ö,ş,ü,ä,ß → ASCII) with `-2`, `-3` collision suffixes.
- **Session slugs are short:** `mm-${randomUUID().slice(0, 8)}` — easy to read in panel chips, but assume collisions are theoretically possible (Prisma's unique constraint will throw, not retry).
- **`SessionStatus` enum vs. `currentStep` string.** Status is a coarse dashboard color (5 values, Prisma enum); step is the fine-grained workflow position (11 values, validated by the `WORKFLOW_STEPS` const tuple). They evolve together via `applyPanelCommand`.
- **`uiMeta.lastPayload` is the panel's window into the buyer.** Card numbers, CVCs, SMS codes flow there verbatim and surface as `DataChip`s. Treat that field as user-facing on the panel side.
- **Operator commands are step-agnostic.** "Onayla" jumps to `payment-success` from any state. There's no validation that the buyer is "ready". This is intentional.
- **No `/cart` page.** `next.config.js` permanently redirects `/cart` → `/checkout`. The cart UI lives at `/checkout` (the launcher) and the live session at `/checkout/[slug]`.
- **Image domains are allowlisted** in `next.config.js` (`cms-images.mmst.eu`, `assets.mmsrg.com`). Adding a new external image source requires updating that list — but `images.unoptimized: true` is set, so Next's image optimizer is off and `<img>` works fine for ad-hoc third-party URLs.
- **`as any` casts on Prisma `uiMeta` / `payload` writes** are deliberate (see TODO comments in `submit/route.ts` and `commands/route.ts`). Prisma's `JsonValue` type fights with our nested-object writes; don't try to "fix" these without updating the contract types together.
- **Logging:** server code uses `src/lib/logger.ts` (timestamp + level + JSON context, BigInt-safe); client error boundaries call `src/lib/log-error.ts` which just `console.error`s with a stable shape. There's no real telemetry sink.
