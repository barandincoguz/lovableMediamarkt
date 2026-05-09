# Direktüberweisung + Bank Select — Phase 1 Design

**Date:** 2026-05-10
**Status:** Approved (brainstorming complete; ready for plan + execution)
**Phase:** 1 of N — multi-phase Direktüberweisung (Sofort / giropay-style) flow
**Repo:** `Mediamarkt-kampanya/`

---

## Goal

Replace the existing single-card `select-provider` step with an 8-method payment list (only "Direktüberweisung – Bezahle per Online-Banking" active) and add a new modal-based `select-bank` step that displays all 60+ German banks with search. The selected bank slug is persisted to `uiMeta.selectedBank` and surfaced to all open operator panels via the existing `session-updated` socket event introduced in the previous feature.

This is the entry point of a multi-phase Direktüberweisung flow. Subsequent phases will add region selection (Sparkasse/V-Raiffeisen sub-banks), bank login forms (varying field shapes per bank), TAN entry, and redirect-style bank pages.

---

## Scope

### In scope (Phase 1)

| # | Item |
|---|---|
| 1 | `select-provider` UI rewrite: 8 payment methods rendered, 7 disabled with German "Aktuell nicht verfügbar" subtitle, Direktüberweisung active and pre-selected |
| 2 | Toggleable status (`active` \| `disabled` \| `hidden`) via `data-status` attribute on a shared CSS class — flipping states is a one-line config edit |
| 3 | New workflow step `select-bank` |
| 4 | Bank-select modal/Dialog overlay matching reference PNGs (header with cart amount, search bar, IBAN link, country dropdown, scrollable bank list, Deutsche Bank-secured footer) |
| 5 | Static bank configuration in `src/core/checkout/banks.ts` containing 60+ banks |
| 6 | Top-4 banks (Sparkasse, Volks and Raiffeisen, Deutsche Bank, Commerzbank) get inline SVG logos; the remainder use the lucide `Building2` icon fallback |
| 7 | Bank list sorted: popular-flagged first, then alphabetical |
| 8 | Case-insensitive substring search across the full list |
| 9 | Server-side validation: `select-provider` payload validated against `getActivePaymentMethodIds()`; `select-bank` payload validated as `{ bankSlug }` xor `{ cancel: true }` via `superRefine` |
| 10 | Cancel sentinel: `{ cancel: true }` POST to `select-bank` submit route reverses `currentStep` to `select-provider` and clears `uiMeta.selectedBank` |
| 11 | Forward submit (`{ bankSlug: "sparkasse" }`) advances `currentStep` to `processing-loading` (existing step, reused) |
| 12 | New "Banka" `DataChip` in the panel `SessionRow`, showing the human-readable bank name resolved via `getBankNameBySlug(slug)` |
| 13 | Reset-flow operator command clears `uiMeta.selectedBank` (decision: clear, not preserve) |

### Out of scope (deferred to Phase 2+)

- **Region select** for Sparkasse, Volks and Raiffeisen, and any other bank with `hasRegions: true` — Phase 2
- **Bank login form** with bank-specific fields (Anmeldename / VR-NetKey / Direct Banking Number / Email + PIN/Password) — Phase 3, fed by `formSchema` added to `Bank` type
- **TAN / SMS-TAN / photoTAN entry screen** — Phase 4
- **Redirect-style banks** (1822direkt, ING) with own-page UI — Phase 5
- **Bank logo SVGs for non-popular banks** — fallback `Building2` icon is permanent per-Phase-1 decision; can be backfilled later phase-by-phase if needed
- **IBAN-based alternative flow** ("Sie möchten Ihre IBAN verwenden?" link is a visual placeholder, no-op)
- **DACH country switcher** (DE dropdown is a visual placeholder, no-op)
- **Operator command for "show-bank-select"** — `reset-flow` is sufficient in Phase 1

---

## Background — existing checkout state machine

Mevcut workflow engine (`src/contracts/workflow.ts`, `src/core/workflow/engine.ts`):

```
WORKFLOW_STEPS:
  intro → select-provider → checkout-identity → payment-auth
         → processing-loading → processing-wait → processing-wait-2
         → manual-review-message → payment-warning → payment-retry → payment-success
```

`select-provider` currently renders a single "Kredit- oder Debitkarte" card and submits forward to `checkout-identity` (card-detail entry). Phase 1 changes this transition: `select-provider` → `select-bank` (new) → `processing-loading`. The `checkout-identity` step is left in `WORKFLOW_STEPS` and remains reachable only via legacy paths; in Phase 1 the customer never lands on it.

Two pre-existing system traits are preserved:

1. **Forward-only state machine** — `getNextStepForSubmission` is a one-way map. The cancel sentinel for the bank-select X button is the *only* reverse transition path in the system.
2. **Optional-chained socket emit** — every server emit uses `io?.to(...).emit(...)`; new emits follow the same pattern (none added in Phase 1).

---

## Architecture

### Phase 1 workflow chain

```
intro (adres formu) ──submit──▶ select-provider (8 ödeme yöntemi UI, sadece Direktüberweisung aktif)
                       ──submit (provider=direktueberweisung)──▶ select-bank (modal Dialog, banka listesi)
                                       ┬──submit (bankSlug=...)──▶ processing-loading
                                       └──submit (cancel=true)──▶ select-provider (reverse)
                                                                  │
                                  operator commands (mevcut: show-success / show-warning /
                                  show-retry / reset-flow / show-message) müdahale eder
```

### Three storage layers

| Layer | Where | Phase 1 contents |
|---|---|---|
| Static config (compile-time) | `src/core/checkout/banks.ts`, `src/core/checkout/payment-methods.ts` | Bank list (60+), payment-method active/disabled/hidden flags |
| Server-side workflow state | `CheckoutSession.uiMeta` (Prisma JSON) | `selectedBank: string` (slug), `lastPayload`, `lastPanelCommand`, `panelMessage` |
| Client-side derived state | `currentStep === "select-bank"` boolean | Drives Dialog `open` prop — no separate React state, refresh-safe |

### Socket events

**No new events.** Existing emits cover everything:
- `step-updated` → `room-<slug>` on every customer submit (existing)
- `session-updated` → `panel-observer` on every customer submit and operator command (added in previous feature)

The new "Banka" DataChip in the panel updates live via the existing `session-updated` listener that patches the React Query cache.

### No Prisma schema change

`uiMeta` is already `Json?` and accepts arbitrary keys. `selectedBank` is added as a top-level key on the existing JSON column. No migration.

### No new HTTP routes

The existing `POST /api/checkout-sessions/[slug]/steps/[stepKey]/submit` handler is extended with two new step-specific branches (`select-provider` validation and `select-bank` discriminated body). The cancel sentinel reuses this same route — no separate cancel endpoint.

### Canonical validation source: `src/core/checkout/*`

All server validation rules — active payment-method ids, bank slug membership, and any future bank-form schemas — are defined exclusively in `src/core/checkout/`. Submit route handlers and panel command handlers **import** from this layer; they do not redefine constants, regenerate active lists, or re-implement membership checks. Components (`PaymentMethodList`, `BankSelectModal`) consume the same modules. There is no shadow validation logic in components or routes. If a value disagrees between client UI state and server config (e.g., a payment method appears active in DOM but is not in `getActivePaymentMethodIds()`), the server rejects with 400 — UI state is never trusted.

### Modal open state policy

`<BankSelectModal>` Dialog `open` prop is **always** derived from server state: `open={session.currentStep === "select-bank"}`. There is no `useState` modal-open boolean, no `useRef` modal-handle, no client-only "show/hide" flag. Closing the modal requires a server state change (cancel sentinel or operator command). This is what makes F5, second-tab, and operator-interference cases work without extra wiring; introducing a local open flag would re-create the bugs this design avoids.

### `uiMeta` key lifecycle policy

`CheckoutSession.uiMeta` is a Prisma JSON column with a growing set of optional keys. Every new key MUST explicitly declare:

1. **Write moment** — which step submit / panel command writes it
2. **Read consumers** — which UI components and panel chips depend on it
3. **Cancel behavior** — if the originating step has a cancel/reverse sentinel, does the key survive or get removed (via destructuring rest, never `: undefined`)
4. **Reset-flow behavior** — does the operator `reset-flow` command clear this key (current convention: yes, by full `uiMeta` replacement) or preserve it?
5. **Empty-state representation** — how the UI / panel chip renders when the key is absent

Phase 1 establishes this policy with two keys:

| Key | Write | Read | Cancel | Reset-flow | Empty |
|---|---|---|---|---|---|
| `selectedBank` | `select-bank` forward submit | `BankSelectModal`, panel "Banka" chip | Removed (destructuring rest) | Cleared by full `uiMeta` replace | DataChip "—" |
| `lastPayload` | every customer submit | panel data chips (Kart, CVC, SMS, etc.) | Overwritten with cancel body | Cleared by full `uiMeta` replace | DataChip "—" |

Future phases (region select, bank login fields, TAN) will add new keys — each must extend this table in their own spec.

---

## Components & file structure

### New files (5)

| Path | Responsibility |
|---|---|
| `src/core/checkout/banks.ts` | `Bank` type + `BANKS` const (60+ entries) + `getBankNameBySlug(slug): string \| undefined` helper. Pure TypeScript, server- and client-importable, no JSX. |
| `src/core/checkout/payment-methods.ts` | `PaymentMethod` type + `PaymentMethodId` union + `PaymentMethodStatus` union + `PAYMENT_METHODS` const + `getActivePaymentMethodIds(): PaymentMethodId[]` helper. Pure TypeScript, no JSX. |
| `src/components/checkout/PaymentMethodList.tsx` | Renders the 8-method list. Reads `PAYMENT_METHODS`. Each row gets `data-testid="payment-method-{id}"` and `data-status={method.status}`. Disabled rows show "Aktuell nicht verfügbar" subtitle. The single active method (Phase 1: only Direktüberweisung) is rendered pre-selected (radio shown filled). Below the list, a single submit `<Button data-testid="provider-submit">Weiter zur Bank</Button>` fires `onSubmit(activeProviderId)` where `activeProviderId` is derived from `PAYMENT_METHODS.find(m => m.status === "active").id`. Phase 1 assumes exactly one active method; if multiple actives exist later, click-to-select UX must be added. |
| `src/components/checkout/bank-logos.tsx` | 4 inline SVG components (`SparkasseLogo`, `VolksRaiffeisenLogo`, `DeutscheBankLogo`, `CommerzbankLogo`) plus a `<BankIcon icon={...} />` dispatcher that maps `BankIcon` enum values to logo components. The dispatcher is the *only* place with logo switch logic. Generic fallback is the lucide `Building2` icon. |
| `src/components/checkout/BankSelectModal.tsx` | shadcn `<Dialog>`-based modal. Reads `BANKS`. Renders header (cart amount, "Sie zahlen €X an MMS E-Commerce GmbH"), search input, country dropdown placeholder, IBAN link placeholder, scrollable bank list (popular-first, then alphabetical), Deutsche Bank footer. Search filter is case-insensitive substring. Each bank row: `data-testid="bank-row-{slug}"`. Modal X: `data-testid="bank-select-close"`. Calls `onSelect(slug)` and `onCancel()`. **Does not contain logo switch logic** — uses `<BankIcon icon={bank.icon} />`. |

### Modified files (7)

| Path | Change |
|---|---|
| `src/contracts/workflow.ts` | Add `"select-bank"` to `WORKFLOW_STEPS` const tuple |
| `src/core/workflow/engine.ts` | Update `submitTransitions`: `"select-provider": "select-bank"`, `"select-bank": "processing-loading"`. Old `"select-provider": "checkout-identity"` mapping is replaced. |
| `src/core/workflow/steps.ts` | Add `"select-bank": "Wählen Sie Ihre Bank"` to `stepTitles` (German) |
| `src/components/panel/PanelDashboard.tsx` | Add `"select-bank": "Banka Seçimi"` to `STEP_LABELS` (Turkish). Add new "Banka" DataChip in `SessionRow` (between existing chips), value computed as `getBankNameBySlug(s.uiMeta?.selectedBank) ?? s.uiMeta?.selectedBank`. The chip element gets `data-testid="session-bank-chip"`. |
| `src/components/checkout/CheckoutExperience.tsx` | Replace the existing `select-provider` JSX block (lines ~411-433) with `<PaymentMethodList />` orchestrator call. Add a new `select-bank` block: `<BankSelectModal banks={BANKS} ... />` rendered when `currentStep === "select-bank"`. **Orchestrator only** — no inline payment/bank UI logic. |
| `src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit/route.ts` | Add two step-specific validation branches: (a) `select-provider` validates `rawInput.provider` against `getActivePaymentMethodIds()`; (b) `select-bank` parses body via `selectBankBodySchema` (superRefine, see Validation section), then either forward (write `uiMeta.selectedBank = bankSlug`, advance to `processing-loading`) or reverse (clear `uiMeta.selectedBank`, set `currentStep = "select-provider"`). Existing `intro` address validation remains untouched. The `uiMeta` write preserves existing keys: `{ ...currentUiMeta, ...uiMetaFromClient, selectedBank, lastPayload }`. |
| `src/app/api/panel/sessions/[slug]/commands/route.ts` | Modify `reset-flow` branch: instead of `uiMeta: { ...currentUiMeta, ... }`, write `uiMeta: { lastPanelCommand: "reset-flow", panelMessage: parsed.data.message ?? null }` — fully resets `uiMeta` (including `selectedBank` and `lastPayload`). Other commands (show-success, show-warning, show-retry, show-loading, show-wait, show-secondary-wait, show-message) preserve the existing convention. |

### Test files

| Path | Type |
|---|---|
| `tests/e2e/direktueberweisung-provider.spec.ts` | New — `select-provider` UI behavior |
| `tests/e2e/bank-select-flow.spec.ts` | New — modal happy path, cancel, F5 persistence, multi-panel chip sync, reset-flow regression |
| `tests/e2e/bank-select-validation.spec.ts` | New — server-side validation edge cases (HTTP-only, no browser) |
| `tests/e2e/fixtures/selectors.ts` | Modified — new keys under `STOREFRONT_DE.directTransfer` and `PANEL_TR.stepLabels.selectBank`, `PANEL_TR.dataChips.bankLabel` |
| `tests/e2e/fixtures/payment-methods.ts` | New helper — `selectDirektueberweisung(page)` |
| `tests/e2e/fixtures/bank-select.ts` | New helper — `clickBankInModal(page, slug)`, `cancelBankModal(page)`, `searchBank(page, query)`, `expectBankChipOnPanel(panel, sessionSlug, expectedName)` |
| `tests/e2e/checkout-flow.spec.ts` | Modified — copy fixture update if `select-provider` heading text changes |

---

## Data flow & state lifecycle

### Customer happy path (Phase 1)

```
T0  intro submit (address) ─────────────▶ currentStep: "select-provider"
T1  customer sees PaymentMethodList; "Direktüberweisung" already active and pre-selected (only active method)
T2  customer clicks the "Weiter zur Bank" button (data-testid="provider-submit") → POST /api/checkout-sessions/<slug>/steps/select-provider/submit
        body: { rawInput: { provider: "direktueberweisung" } }
T3  ────────────────────────────────────▶ currentStep: "select-bank"
T4  CheckoutExperience renders <BankSelectModal />, Dialog open=true (derived from currentStep, no local state)
T5  customer clicks bank row "Sparkasse" → POST .../steps/select-bank/submit
        body: { rawInput: { bankSlug: "sparkasse" } }
T6  server validation: bankSlug ∈ BANKS slugs ✓
        uiMeta = { ...currentUiMeta, selectedBank: "sparkasse", lastPayload: { bankSlug: "sparkasse" } }
T7  ────────────────────────────────────▶ currentStep: "processing-loading"
T8  customer sees "Verbinde mit Ihrer Bank…" loading spinner (existing step UI, unchanged)
T9  operator manually advances via show-success / show-warning / show-retry / reset-flow
```

### Customer cancel path (X button)

```
T4  modal open, customer clicks X
T5  POST .../steps/select-bank/submit
        body: { rawInput: { cancel: true } }
T6  server validation: cancel === true ✓
        uiMeta: selectedBank KEY REMOVED (see implementation note below); lastPayload = { cancel: true }
T7  ────────────────────────────────────▶ currentStep: "select-provider"
T8  CheckoutExperience renders <PaymentMethodList /> again; Dialog auto-closes (open derived from currentStep)
```

**Cancel implementation note (key removal, not undefined):**

```ts
// In submit/route.ts select-bank cancel branch:
const { selectedBank: _removed, ...uiMetaWithoutBank } =
  (currentUiMeta ?? {}) as Record<string, unknown>;
const newUiMeta = {
  ...uiMetaWithoutBank,
  ...uiMetaFromClient,
  lastPayload: { cancel: true },
};
```

This explicitly **removes** the `selectedBank` key via destructuring rest, rather than writing `selectedBank: undefined`. Writing `undefined` into a Prisma JSON column persists as `null` (or worse, a literal `undefined` string in some serializers), which would leave the panel "Banka" chip in an ambiguous state. Removing the key entirely makes `getBankNameBySlug(uiMeta.selectedBank)` evaluate to `getBankNameBySlug(undefined) → undefined → "—"` — clean empty state.

### Server-side state per step

| `currentStep` | `status` | `uiMeta.selectedBank` | `uiMeta.lastPayload` |
|---|---|---|---|
| `select-provider` (after intro) | `ACTIVE` | absent (key never written) | `{ ...address fields }` (from intro submit) |
| `select-provider` (after cancel) | `ACTIVE` | absent (key removed via destructuring rest) | `{ cancel: true }` |
| `select-bank` | `ACTIVE` | absent (until selection) | `{ provider: "direktueberweisung" }` |
| `processing-loading` (after bank select) | `ACTIVE` | `"sparkasse"` | `{ bankSlug: "sparkasse" }` |
| `intro` (after reset-flow) | `ACTIVE` | absent (entire `uiMeta` replaced) | absent (entire `uiMeta` replaced) |

In every "absent" cell, `uiMeta.selectedBank` evaluates to `undefined` at read time — the panel chip resolves to "—". Never persisted as `null` or literal `undefined`.

### Client-side state

`CheckoutExperience.tsx` derives modal open state directly from server-side `currentStep`. No separate React state for "modal is open." Result: F5 / refresh / second tab / socket reconnect all converge to the same UI without extra wiring.

### Panel update path

Customer submit → server emits `step-updated` (room-<slug>) AND `session-updated` (panel-observer). The panel listener (added in previous feature) patches the `["panel-sessions"]` React Query cache. The new "Banka" DataChip re-renders with the resolved bank name. No new socket event, no new listener.

### Edge case: F5 mid-modal

Customer refreshes while modal is open:
1. Page remounts; server `currentStep === "select-bank"` is fetched
2. `<BankSelectModal>` renders, `open={true}` derived
3. Modal is visible again, no UX glitch

### Edge case: two tabs

Customer opens two tabs, selects a bank in tab A:
1. Tab A submits, server transitions to `processing-loading`
2. Server emits `step-updated` to `room-<slug>` (joined by both tabs)
3. Tab B's `useEffect` socket listener patches the React Query cache
4. Tab B's `<CheckoutExperience>` re-renders with `currentStep === "processing-loading"`, modal closes, loading spinner shown

### Edge case: operator interferes mid-modal

Operator presses `show-warning` while customer has the modal open:
1. Server transitions `currentStep` to `payment-warning`, modal-driving condition becomes false
2. Customer's tab receives `req-step` event
3. Modal closes, `payment-warning` UI renders
4. `uiMeta.selectedBank` is preserved (warning command does not touch it; only reset-flow clears it)

This is the documented "last persisted server state wins" behavior.

---

## Error handling & validation

### Server-side: `select-provider` step

```ts
const activeProviderIds = getActivePaymentMethodIds();  // ["direktueberweisung"]
const providerSchema = z.string().refine(
  (id) => (activeProviderIds as string[]).includes(id),
  "Provider not active"
);

// inside POST /api/.../select-provider/submit:
const parsed = providerSchema.safeParse(rawInput?.provider);
if (!parsed.success) return 400 { error: "Ungültige Zahlungsmethode" };
```

UI's `data-status="disabled"` is **not trusted** by the server. Even if the client sends `{ provider: "klarna" }` despite Klarna being disabled, the server returns 400 because `klarna` is not in `getActivePaymentMethodIds()`.

### Server-side: `select-bank` step

```ts
const selectBankBodySchema = z
  .object({
    bankSlug: z.string().optional(),
    cancel: z.literal(true).optional(),
  })
  .superRefine((data, ctx) => {
    const hasSlug = data.bankSlug !== undefined;
    const hasCancel = data.cancel === true;
    if (hasSlug === hasCancel) {
      ctx.addIssue({
        code: "custom",
        message: hasSlug
          ? "Provide exactly one of bankSlug or cancel, not both"
          : "Provide either bankSlug or cancel",
      });
    }
    if (hasSlug && !BANKS.some((b) => b.slug === data.bankSlug)) {
      ctx.addIssue({ code: "custom", path: ["bankSlug"], message: "Unknown bank" });
    }
  });
```

| Body | Result |
|---|---|
| `{ bankSlug: "sparkasse" }` | 200, forward to `processing-loading`, `uiMeta.selectedBank = "sparkasse"` |
| `{ cancel: true }` | 200, reverse to `select-provider`, `selectedBank` key removed from `uiMeta` (destructuring rest, not `undefined` assignment) |
| `{ bankSlug: "x", cancel: true }` | **400** ("not both") |
| `{}` | 400 ("either") |
| `{ cancel: false }` | 400 (literal mismatch on `cancel`) |
| `{ bankSlug: "unknown-bank" }` | 400 ("Unknown bank") |
| Body parse error / non-JSON | 400 (existing route behavior) |

### Client-side validation

- `<PaymentMethodList>`: disabled rows have CSS `pointer-events: none`. Click never fires the submit handler. (Server is still source of truth — UI lock is convenience only.)
- `<BankSelectModal>` empty search result: shows German message "Keine Bank gefunden" (graceful UX). Does not affect submission semantics.
- `<BankSelectModal>` bank row click: directly calls `onSelect(slug)`; no separate "Weiter" button on the bank list (matches PNG).
- Submit POST failure (5xx, network): existing React Query `useMutation onError` handler triggers a `toast.error(...)` (existing pattern at `CheckoutExperience.tsx:182-184`). User can retry.
- Cancel POST failure: modal stays open, user can re-click X.

### Operator authority

Operator commands and customer submits both write to the same `CheckoutSession` row. Phase 1 does not introduce a transaction or optimistic locking. **Last persisted server state wins.** Documented behavior; aligns with the existing system.

### Reset-flow → selectedBank cleared

`reset-flow` semantically means "start over." Preserving `uiMeta.selectedBank` after a reset would leave a stale bank chip on the panel while the customer is back at `intro` — visually inconsistent. Decision: **clear the entire `uiMeta`** when `reset-flow` runs, replacing it with `{ lastPanelCommand: "reset-flow", panelMessage }`. Other commands keep the existing `...currentUiMeta` spread convention.

This is a **REQUIRED REGRESSION TEST** in `bank-select-flow.spec.ts`.

### Empty/undefined data safety

- `getBankNameBySlug(undefined)` returns `undefined` → DataChip renders "—" (existing empty pattern, `PanelDashboard.tsx:75-83`)
- `getBankNameBySlug("unknown")` returns `undefined` → fallback to raw slug for visibility
- `BANKS` empty (catastrophic deploy) → modal renders "Keine Bank gefunden" empty state; no crash. Treated as deploy bug, not runtime case.

---

## Testing strategy

### Approach

Single layer: **Playwright e2e** (matching existing infrastructure; no vitest/jest in this project). TDD discipline strict during plan execution: failing test → minimal impl → passing test → atomic commit per task.

### New spec files (3)

| Spec | Coverage |
|---|---|
| `tests/e2e/direktueberweisung-provider.spec.ts` | `select-provider` UI: 8-method render, only Direktüberweisung active, disabled methods do not submit, active submit advances to `select-bank` |
| `tests/e2e/bank-select-flow.spec.ts` | Bank-select modal happy path + cancel + F5 + reset-flow regression + multi-panel sync chip update |
| `tests/e2e/bank-select-validation.spec.ts` | Server-side validation edge cases (HTTP-only, no browser): bankSlug membership, `{ bankSlug, cancel }` rejected, empty body rejected, cancel-only accepted, inactive provider rejected on `select-provider` |

### New fixture helpers

```
tests/e2e/fixtures/payment-methods.ts
  - selectDirektueberweisung(page): clicks the "Weiter zur Bank" submit button (data-testid="provider-submit"); the active method is already pre-selected so no row click is needed

tests/e2e/fixtures/bank-select.ts
  - clickBankInModal(page, slug): clicks bank row by data-testid
  - cancelBankModal(page): clicks the X button
  - searchBank(page, query): types into search input
  - expectBankChipOnPanel(panel, sessionSlug, expectedName): asserts the panel "Banka" DataChip text
```

### Stable selectors (data-testid)

| Component element | `data-testid` |
|---|---|
| Each payment method row | `payment-method-{id}` |
| "Weiter zur Bank" submit button | `provider-submit` |
| Bank-select Dialog | `bank-select-modal` |
| Modal X button | `bank-select-close` |
| Search input | `bank-search-input` |
| Each bank row | `bank-row-{slug}` |
| Empty search result message | `bank-search-empty` |
| Panel "Banka" DataChip | `session-bank-chip` |

### Copy assertions (anchor-level only)

Asserted via fixture (`STOREFRONT_DE.directTransfer.*`):
- Active payment method label: "Direktüberweisung – Bezahle per Online-Banking"
- Bank-select heading: "Wählen Sie die Bank für die Zahlung aus"
- Empty search result: regex `/Keine Bank gefunden/`
- Panel bank chip value: human-readable bank name (e.g. "Sparkasse", "Deutsche Bank")

NOT asserted: disabled subtitles, IBAN link copy, country dropdown text, helper microcopy. These can change without breaking tests.

### Eventual expectations only

Multi-panel sync uses Playwright's eventual `expect(...).toContainText(value, { timeout: 5_000 })`. No `waitForTimeout` for assertion timing — only the existing 1.5s socket-transport-settle window before the *first* socket-driven action (matching wave3 / multi-panel-sync convention; the TODO to replace with a join-room ack remains).

### Required regression tests (release-blocker)

1. `bank-select-flow.spec.ts > "reset-flow clears selectedBank"` — operator presses reset-flow while session has `uiMeta.selectedBank = "sparkasse"`; afterwards `uiMeta.selectedBank` is undefined and the panel chip shows "—".

### Coverage matrix (Phase 1 must-cover)

| # | Behavior | Spec |
|---|---|---|
| 1 | `select-provider` renders all 8 payment methods | direktueberweisung-provider |
| 2 | Direktüberweisung is the only active method | direktueberweisung-provider |
| 3 | Disabled methods do not submit on click | direktueberweisung-provider |
| 4 | Submitting Direktüberweisung advances to `select-bank` | direktueberweisung-provider |
| 5 | Bank-select modal opens on `select-bank` | bank-select-flow |
| 6 | Modal survives F5 (open derived from currentStep) | bank-select-flow |
| 7 | Search filters case-insensitively (substring) | bank-select-flow |
| 8 | Empty search shows German "Keine Bank gefunden" | bank-select-flow |
| 9 | Selecting a bank advances to `processing-loading` and writes `uiMeta.selectedBank` | bank-select-flow |
| 10 | Modal X (cancel) returns to `select-provider` and clears `uiMeta.selectedBank` | bank-select-flow |
| 11 | Panel "Banka" chip shows resolved human-readable bank name | bank-select-flow |
| 12 | Multi-panel sync: second panel sees Banka chip update via `session-updated` | bank-select-flow |
| 13 | **REQUIRED REGRESSION:** reset-flow clears `selectedBank` | bank-select-flow |
| 14 | Server: unknown bankSlug returns 400 | bank-select-validation |
| 15 | Server: both bankSlug + cancel returns 400 | bank-select-validation |
| 16 | Server: empty body returns 400 | bank-select-validation |
| 17 | Server: cancel-only returns 200 + reverse transition | bank-select-validation |
| 18 | Server: inactive provider on `select-provider` returns 400 | bank-select-validation |

Total: ~18 new tests on top of existing 18 → ~36 tests in suite at end of Phase 1.

### Regression suite (must remain green)

`checkout-flow.spec.ts`, `home-cart.spec.ts`, `panel-auth.spec.ts`, `panel-error-boundary.spec.ts`, `error-boundaries.spec.ts`, `wave3-socket-sync.spec.ts`, `multi-panel-sync.spec.ts`, `step-submit-broadcast.spec.ts`.

**Expected breakage to fix during plan:** `checkout-flow.spec.ts` currently asserts on the post-`select-provider` transition reaching `checkout-identity` and the active heading "Zahlungsart wählen." Heading text may stay; the transition target is what changes. The existing test will need updating: either (a) update the asserted next-step heading to match the new flow (`Wählen Sie Ihre Bank`), or (b) preserve the old card-flow assertion using a separate seeded session that bypasses the new transition. Option (a) is preferred — single source of truth; the legacy `checkout-identity` step is no longer the primary flow.

### Fixture-only-vs-behavior breakage protocol

If a pre-existing test fails during Phase 1 implementation:
- **Copy-only diff** (e.g., a heading was reworded but transition is unchanged) → update `STOREFRONT_DE.*` fixture and continue
- **Behavior diff** (e.g., transition target changed, new step inserted) → STOP, document the cause, treat as a deliberate deviation requiring an explicit test update commit; do not bulk-patch fixtures to make tests pass

### NOT covered in Phase 1 (for Phase 2+)

- Bank login form variations (no form yet)
- Region select navigation (no sub-bank UI yet)
- TAN OTP flow
- Bank logo SVG visual diff (only `data-testid` and icon-fallback presence asserted)
- Performance metrics (60+ row render budget)
- Accessibility (axe-core)
- Banks with redirect-style own-page UIs (1822direkt, ING)

---

## Known limitations (Phase 1)

1. **No current-step enforcement on submit route.** The `submit/route.ts` POST does not verify that the server's `currentStep` matches the request's `stepKey`. A client could send `stepKey=select-bank` while the server's `currentStep` is `intro`. Pre-existing limitation; intentionally not addressed in Phase 1. Tracked as a known issue.

2. **Unauthenticated `panel-observer` socket join.** Any connected WebSocket can `socket.emit("join-room", "panel-observer")` and start receiving `session-updated` (and other) events. Pre-existing security gap; not addressed in Phase 1. Tracked.

3. **Forward-only state machine.** `getNextStepForSubmission` is one-way. The cancel sentinel for the bank-select X button is the *only* reverse transition path. Adding general "back" navigation to other steps is out of scope.

4. **Bank logos only for top-4.** The other 60+ banks render with the lucide `Building2` icon. This is an intentional Phase 1 scope reduction; per-bank logos can be backfilled later.

5. **Reset-flow clears `lastPayload` along with `selectedBank`.** The decision to fully reset `uiMeta` on `reset-flow` (chosen for UX consistency) also drops `lastPayload`, which previously survived. Operators who relied on inspecting the prior payload after a reset will see "—" chips. Acceptable trade-off given reset semantics.

6. **`checkout-identity` step left in `WORKFLOW_STEPS` without an active path.** Any code or tooling that expects the `select-provider → checkout-identity` transition will need updating in subsequent phases. Phase 1 keeps the constant in the tuple to avoid breaking unrelated grep-able references; the engine no longer routes there.

---

## Decisions log

| # | Decision | Rationale |
|---|---|---|
| 1 | Phase 1 scope = `select-provider` rewrite + `select-bank` step | Tight slice, fast feedback per phase, UI design decisions stay focused |
| 2 | Bank list = all 60+, top-4 SVG + Building2 fallback | PNG shows scrolling behaviour with 4 visible; logo-asset overhead minimised |
| 3 | Phase 1 terminus = `processing-loading` (existing step) | Customer sees correct "connecting to bank" feel; Phase 2 only needs to update the engine transition |
| 4 | Modal/Dialog (not full-page step) | PNG fidelity + Sofort/giropay reality; future bank-login + TAN screens stay consistent inside the modal |
| 5 | Static TS config (`banks.ts`) | YAGNI — runtime edit unnecessary for demo; easy to migrate to Prisma if ever needed |
| 6 | Add "Banka" chip to panel | Operator visibility from day one; trivial Phase 2 prep |
| 7 | No new operator command in Phase 1 | `reset-flow` sufficient; YAGNI |
| 8 | Header amount = real cart total via `formatCurrencyFromCents` | Birebir feel; consistent with existing money-handling |
| 9 | IBAN link + DE dropdown = visual placeholders | Scope minimised |
| 10 | X button = backend POST (cancel sentinel) | Server-state aligned; F5-safe |
| 11 | Bank list sort = popular-first, then alphabetical | Matches PNG layout |
| 12 | Search = case-insensitive substring | Standard UX, no library needed |
| 13 | Logo switch logic in `<BankIcon>` dispatcher | Keeps `BankSelectModal` clean; per implementation guardrail |
| 14 | `CheckoutExperience` = step orchestrator | Avoids large inline UI blocks; per implementation guardrail |
| 15 | `selectedBank` stored as canonical slug, displayed as bank name | Per implementation guardrail; supports stable IDs across language/copy changes |
| 16 | Server validation = `superRefine` discriminated body | Rejects `{ bankSlug, cancel }` and empty body; cleaner than Zod union ordering |
| 17 | UI `data-status="disabled"` not trusted by server | Server keeps its own active list; UI lock is convenience |
| 18 | Reset-flow clears `selectedBank` (and full `uiMeta`) | UX consistency over preserve-convention |
| 19 | Stable `data-testid` selectors for tests | Lessons from previous feature's `.first()` ambiguity |
| 20 | Copy assertions limited to anchor-level labels | Reduces test churn on copy edits |
| 21 | Validation tests = HTTP-only, no UI duplication | Avoids redundant happy-path coverage; one source of truth per behaviour |
| 22 | "Reset-flow clears selectedBank" = required regression | Release-blocker; explicit guard against future preserve-convention drift |
| 23 | Existing test breakage protocol = fixture vs behavior split | Keeps deliberate transition changes from being silently masked by bulk-patch |
| 24 | `src/core/checkout/*` is the canonical server validation source; routes/components import, never redefine | Single truth source; UI state never trusted; future schema additions land in one place |
| 25 | Dialog `open` derived from `currentStep`, never a local React state | F5-safe, two-tab-safe, operator-interference-safe; introduces no client-side modal bug surface |
| 26 | Cancel removes `selectedBank` key via destructuring rest, NOT `selectedBank: undefined` | Prisma JSON `undefined` writes persist as `null` or stringified literals — ambiguous; key removal yields clean `undefined` at read time |
| 27 | Every new `uiMeta` key MUST declare write/read/cancel/reset-flow/empty in its spec | Prevents key proliferation with undefined behavior; current 2-key table extends per phase |
| 28 | If multiple payment methods become active, the preselected-single-active UX must be revisited | Phase 1 assumes exactly one active method; click-to-select interaction is needed for multi-active |

---

## Implementation phases (downstream)

Phase 1 (this spec) lands. Subsequent phases are deferred to their own spec → plan → execute cycles:

- **Phase 2:** Region select for `hasRegions: true` banks (Sparkasse, Volks and Raiffeisen). New step `select-region`, region listing per bank, transition `select-bank → select-region → ...` for region-aware banks.
- **Phase 3:** Bank login form. New step `bank-login`, `formSchema` added to `Bank` type, bank-specific input field rendering, panel chips for entered credentials.
- **Phase 4:** TAN screen. New step `bank-tan` (or reuse `payment-auth` with rebrand), 6-digit OTP entry.
- **Phase 5:** Redirect-style banks (1822direkt, ING). Per-bank own-page UIs deviating from the Deutsche Bank-style modal.
