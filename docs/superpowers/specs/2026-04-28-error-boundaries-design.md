# Global Error Boundaries & Fallbacks — Design

**Date:** 2026-04-28
**Project:** `Mediamarkt-kampanya/` (Next.js App Router, Tailwind, react-query, socket.io)
**Status:** Approved through brainstorming, awaiting user review of this spec before implementation plan.

## Goal

Make the application incapable of crashing to a blank white screen. Wrap the two most state-heavy client subtrees — checkout and panel — in a reusable client-side error boundary with localized, branded fallback UI, and refactor the existing Next.js page-level error pages to use the project's `mm-*` Tailwind tokens.

## Non-goals

- No business logic changes. Zustand stores, Prisma schema, react-query mutations, OTP flow, workflow step reducers, and socket protocol stay untouched.
- No new test files unless explicitly requested. Verification is manual (build + smoke checks per § Verification below).
- No external telemetry service in this iteration. A `logError()` chokepoint is introduced so Sentry (or similar) can be wired up later by replacing one function body.
- No bilingual UI. Storefront stays German; panel stays Turkish.

## Decisions locked during brainstorming

| #   | Question                 | Decision                                                                                                                                                                                                                                                    |
| --- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Library for the boundary | `react-error-boundary` package (small, stable, gives `useErrorBoundary().showBoundary()` and `resetKeys`).                                                                                                                                                  |
| 2   | Panel error language     | Turkish (matches existing panel UI; storefront stays German).                                                                                                                                                                                               |
| 3   | Reset semantics          | `resetKeys` for auto-clear on key change **plus** retry-counter escalation — after 2 manual retries the soft retry button is replaced by `window.location.reload()`.                                                                                        |
| 4   | WebSocket fatal failures | Manual escalation via `useErrorBoundary().showBoundary()` from inside socket handlers — narrowly defined as "fatal" only (`connect_error` after socket.io's own retry budget is exhausted, plus structured auth failures). Transient blips remain `toast`s. |
| 5   | Telemetry                | `logError()` helper as a single chokepoint, currently `console.error` only. No new dependency.                                                                                                                                                              |

These rules also apply per existing project memory: panel = Turkish, storefront = German, never mix on either surface.

## Architecture

### File layout

```
src/
├── app/
│   ├── error.tsx                           ← REWRITTEN: Tailwind mm-* tokens, German (existing copy preserved)
│   ├── global-error.tsx                    ← REWRITTEN: Tailwind mm-* tokens, German (existing copy preserved)
│   ├── not-found.tsx                       ← (already German + correct, no change unless trivial alignment needed)
│   └── error.module.scss                   ← DELETED in a final cleanup commit, gated on grep showing zero references
│
├── components/
│   └── common/
│       ├── ErrorBoundary.tsx               ← NEW: thin wrapper around react-error-boundary + retry escalation + logError
│       ├── CheckoutErrorFallback.tsx       ← NEW: German fallback for storefront/checkout
│       └── PanelErrorFallback.tsx          ← NEW: Turkish fallback for panel
│
└── lib/
    └── log-error.ts                        ← NEW: logError(error, ctx) chokepoint, currently console.error
```

No shared bilingual fallback. German and Turkish copy stay in separate components so future copy changes are isolated and `grep` for German strings doesn't accidentally hit panel code.

### `ErrorBoundary` public API

`src/components/common/ErrorBoundary.tsx` re-exports a wrapper around `react-error-boundary`'s `ErrorBoundary`. Public API:

```ts
type ErrorFallbackProps = FallbackProps & {
  retryCount: number; // 0, 1, 2…
  hasExhaustedRetries: boolean; // true once retryCount >= MAX_RETRIES (2)
};

type Props = {
  FallbackComponent: ComponentType<ErrorFallbackProps>;
  children: ReactNode;
  resetKeys?: unknown[]; // forwarded to react-error-boundary
  context?: string; // "checkout" | "panel" | …, passed to logError
};
```

Internal behavior:

- `useRef<number>` for `retryCount`. `onReset` increments it; `MAX_RETRIES = 2`. Exposed to fallback as `hasExhaustedRetries`.
- `onError={(err, info) => logError(err, { context, componentStack: info.componentStack })}`.
- `resetKeys` forwarded directly. When the array changes, the boundary clears automatically (used for `[session.slug]` in checkout).

`FallbackComponent` form (not the `fallback` element form) is required because the fallback needs live `error`, `resetErrorBoundary`, and `retryCount` props.

### Fallback UI

Both fallbacks share the same DOM shape — only copy and link targets differ. The aesthetic mirrors the existing `error.module.scss` card, ported to Tailwind tokens. Approximate Tailwind:

- Outer container: `bg-mm-page min-h-[60vh] flex items-center justify-center px-4 py-10`
- Card: `bg-card border border-mm-border rounded-2xl shadow-lg max-w-xl w-full p-8 sm:p-10`
- Icon: `<AlertTriangle className="w-10 h-10 text-mm-red mb-4" />` from `lucide-react`
- Eyebrow: `text-xs font-bold uppercase tracking-[0.12em] text-mm-red mb-2`
- Headline: `text-2xl sm:text-3xl font-bold text-mm-text mb-2`
- Body: `text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6`
- Buttons: shadcn `<Button>` from `@/components/ui/button`. Primary = filled `bg-mm-red text-white hover:bg-mm-red-hover rounded-full px-6`. Secondary = `variant="outline"` with `border-mm-border text-mm-text`.
- Dev-only details: `{process.env.NODE_ENV === "development" && <details className="mt-6 text-xs text-mm-text-muted font-mono">…</details>}`

#### `CheckoutErrorFallback` (German)

| Element          | Default                                                                                  | After exhausted retries (`retryCount >= 2`)       |
| ---------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Eyebrow          | `MediaMarkt`                                                                             | `MediaMarkt`                                      |
| Headline         | `Ein unerwarteter Fehler ist aufgetreten.`                                               | `Ein unerwarteter Fehler ist aufgetreten.`        |
| Body             | `Bitte versuchen Sie es erneut. Ihre Bestellung ist sicher und wurde nicht abgeschickt.` | `Bitte laden Sie die Seite neu, um fortzufahren.` |
| Primary button   | `Erneut versuchen` → `resetErrorBoundary()`                                              | `Seite neu laden` → `window.location.reload()`    |
| Secondary button | `Zur Startseite` → `<a href="/">`                                                        | `Zur Startseite` → `<a href="/">`                 |

#### `PanelErrorFallback` (Turkish)

| Element          | Default                                              | After exhausted retries                       |
| ---------------- | ---------------------------------------------------- | --------------------------------------------- |
| Eyebrow          | `Panel`                                              | `Panel`                                       |
| Headline         | `Beklenmeyen bir hata oluştu.`                       | `Beklenmeyen bir hata oluştu.`                |
| Body             | `Lütfen tekrar deneyin. Açık oturumlar etkilenmedi.` | `Devam etmek için sayfayı yenileyin.`         |
| Primary button   | `Tekrar dene` → `resetErrorBoundary()`               | `Sayfayı yenile` → `window.location.reload()` |
| Secondary button | `Panele dön` → `<a href="/panel">`                   | `Panele dön` → `<a href="/panel">`            |

### Page-level error pages (`error.tsx`, `global-error.tsx`)

Same card shape as the fallback components, same German copy that already exists in `src/app/error.tsx` and `src/app/global-error.tsx`, rewritten with Tailwind `mm-*` tokens (no SCSS module). `global-error.tsx` keeps its `<html lang="de"><body>` wrapper since it replaces the root layout when fired. Both call `logError(error, { context: "page-error" | "global-error", digest: error.digest })` from a `useEffect`.

`error.module.scss` deletion is gated on a final `grep -r "error.module.scss" src/` showing zero remaining imports.

### Integration points

#### Checkout

`src/app/checkout/[slug]/page.tsx`:

```tsx
<ErrorBoundary
  FallbackComponent={CheckoutErrorFallback}
  resetKeys={[params.slug]}
  context="checkout"
>
  <CheckoutExperience initialSession={toSessionView(session)} />
</ErrorBoundary>
```

`StoreHeader`, `Top`, `Footer` stay outside the boundary so global chrome remains visible during a checkout-only crash; the user can navigate away via the header logo.

#### Panel

`src/app/panel/page.tsx`:

```tsx
<ErrorBoundary FallbackComponent={PanelErrorFallback} context="panel">
  <PanelDashboard />
</ErrorBoundary>
```

No `resetKeys` (panel has no slug-style identity). Auto-clear after a socket reconnect happens via the `showBoundary()` capture path below — once the user clicks `Tekrar dene` the next render uses the fresh socket connection.

#### Fatal-socket capture inside the components (purely additive)

In `src/components/checkout/CheckoutExperience.tsx`, near the existing `socket.on(...)` block (currently around L102–L134):

```tsx
import { useErrorBoundary } from "react-error-boundary";

export function CheckoutExperience(...) {
  const { showBoundary } = useErrorBoundary();
  // …existing code unchanged…

  useEffect(() => {
    const socket = getSocketClient();
    // …existing listeners unchanged…

    const handleFatal = (err: Error) => showBoundary(err);
    socket.on("connect_error", handleFatal);

    return () => {
      // …existing cleanups unchanged…
      socket.off("connect_error", handleFatal);
    };
  }, [/* existing deps */]);
}
```

Same pattern in `src/components/panel/PanelDashboard.tsx`.

**Definition of "fatal" (intentionally narrow):**

- `connect_error` events that fire after socket.io's own reconnection budget has been exhausted (i.e. the client itself has given up).
- Server-emitted structured auth failures.

Transient `disconnect` / `reconnect_attempt` events are **not** fatal and stay as their current `toast` (or silent) behavior.

**Edits inside `CheckoutExperience.tsx` and `PanelDashboard.tsx` are limited to:** (a) one new import line, (b) one `useErrorBoundary()` call, (c) one new socket listener pair (`on` + `off`). No existing line is modified. No business logic, react-query, Zustand, OTP, or workflow code is touched.

### `logError` helper

```ts
// src/lib/log-error.ts
type LogContext = {
  context?: string;
  componentStack?: string;
  digest?: string;
};

export function logError(error: unknown, ctx: LogContext = {}): void {
  const err = error instanceof Error ? error : new Error(String(error));
  console.error("[error]", {
    context: ctx.context,
    message: err.message,
    stack: err.stack,
    ...ctx,
  });
}
```

Used in 4 places: `error.tsx`, `global-error.tsx`, `<ErrorBoundary onError>`, and the socket fatal handler before `showBoundary()`. Replacing this function body is the only edit required to wire Sentry/etc. later.

## Data flow

```
render-time exception inside subtree
        │
        ▼
  React error machinery
        │
        ▼
  <ErrorBoundary> catches  ──onError──▶  logError(...)
        │
        ▼
  FallbackComponent renders (German or Turkish)
        │
   ┌────┴────────┐
   │             │
   ▼             ▼
"Retry" click   "Reload" (after 2 retries)
   │             │
   ▼             ▼
 reset()    window.location.reload()
   │
   ▼
 retryCount++; subtree re-mounts


socket "connect_error" (after retry exhaustion)
        │
        ▼
  handleFatal(err)  ──▶  showBoundary(err)
        │
        ▼
  same path as above, fallback shows


navigation: /checkout/A → /checkout/B
        │
        ▼
  resetKeys=[params.slug] changes
        │
        ▼
  boundary auto-resets, retryCount stays at 0 for new slug
```

## Error handling

- The boundary itself only catches sync render/lifecycle errors — async errors (fetch rejections, socket callbacks) must use `showBoundary()` to enter the boundary.
- A render error inside a `FallbackComponent` would normally crash silently; we keep both fallbacks dead simple (no async, no react-query, no socket usage) so this cannot happen.
- The boundary lives below `StorefrontProviders`, so `react-query`, `sonner`, `next/navigation` are all available inside the fallback.
- `global-error.tsx` is the last line of defense: it fires only when the root layout itself crashes, replaces the entire HTML tree, and uses inline classes only (no provider context available).

## Verification (manual, no new tests)

Run before declaring the implementation complete:

1. **Build & typecheck pass.** `npm run build` clean.
2. **Storefront happy path unchanged.** `/`, `/checkout`, `/checkout/[slug]` render identically to baseline; place-order flow still works end-to-end.
3. **Panel happy path unchanged.** `/panel-login` → `/panel` still renders, all socket commands still work.
4. **Boundary actually catches** — temporarily inject `throw new Error("test")` inside `CheckoutExperience` render once. Confirm:
   - Fallback shows in German with the correct headline and buttons.
   - Click `Erneut versuchen` → recovers (after the throw is removed).
   - With throw still in place, click `Erneut versuchen` twice → button label flips to `Seite neu laden` and clicking it triggers a real `window.location.reload()`.
   - Same drill in `PanelDashboard` with Turkish strings.
   - **Revert the throw before commit.**
5. **`resetKeys` works.** Navigate to `/checkout/A`, force an error, then navigate to `/checkout/B`; confirm the fallback auto-clears without a manual click.
6. **Socket capture is conservative.** Toggle devtools offline briefly during checkout — confirm a transient disconnect does **not** trigger the boundary; only a sustained `connect_error` after socket.io gives up should.

## Rollout safety

- All edits to `CheckoutExperience.tsx` / `PanelDashboard.tsx` are additive; the diff is a few lines, easy to revert.
- `error.module.scss` removal is gated on `grep -r "error.module.scss" src/` showing zero references first. If anything still imports it, it stays.
- The implementation plan will sequence work as independent steps (lib helper → boundary → fallbacks → page wraps → page-level redesign → socket capture → cleanup), each independently revertible.
- Style cleanup (deleting `error.module.scss`) lands in its own final commit, never combined with logic changes, so reverting styling is decoupled from reverting boundary behavior.

## Risks & open considerations

- **`socket.io` retry semantics** vary by client config. The implementation should read the existing socket client setup once (`src/storefront/socket`) and pick a "fatal" definition that matches whatever reconnection budget is configured there, rather than hardcoding a number.
- **`global-error.tsx` cannot use `<Button>` from `@/components/ui/button`** because providers may not be mounted when it fires. It must use plain `<button>` / `<a>` with raw Tailwind classes — same visual result, no provider dependency.
- **`useErrorBoundary()` requires the component to render under an `<ErrorBoundary>`.** If `CheckoutExperience` or `PanelDashboard` is ever rendered standalone (e.g. Storybook, a test harness), the hook will throw. Mitigation: a small noop fallback when the hook context is absent — to be evaluated during implementation, not in the spec.
