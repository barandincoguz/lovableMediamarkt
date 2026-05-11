# Checkout Visual Polish — Design

**Date:** 2026-05-11
**Status:** Approved (post-Codex adversarial review)
**Phase:** Visual polish (post Phase 1 + Phase 2)
**Branch baseline:** `main` @ `a3575c9`

## Summary

Tighten the visual fidelity of the Direktüberweisung checkout flow against the reference PNGs without scope-creeping into bank brand assets or new functionality. Three discrete improvements:

1. Add a shared `<PSPFooter />` component containing a collapsible legal disclaimer + "secured by Deutsche Bank" trust badge. Mounted in both `BankSelectModal` and `RegionSelectModal`.
2. Reorder and re-style `RegionSelectModal` to match the PNG layout: amount → search → small section header (parent bank) → list. Drop row chevrons, fix `Zurück` spelling, replace page-title-styled parent name with a section-header-styled visible label and a `sr-only` `<DialogTitle>`.
3. Storefront-wide voice conversion to **du-form**, with **Sie** kept only inside PSP modal context (BankSelectModal, RegionSelectModal, PSPFooter). Document the boundary in `CLAUDE.md`.

This phase makes no functional changes (no workflow steps, no API routes, no database). It is purely presentational + voice consistency.

## Reference assets

PNG sources (untracked, repo root, parent of `Mediamarkt-kampanya/`):

- `bu-ödemeye-tıkladıktan-sonra-ana-banka-ekranı-olacak.png` — `BankSelectModal` target
- `bankaya-tıkladıktan-sonra-bolgeler.png` — `RegionSelectModal` target
- `sadece-alttaki-olacak.png` — confirms du in storefront ("Du hast Direktüberweisung als Bezahlungsmethode ausgewählt")

## Scope

### In scope

| # | Change | Files |
|---|---|---|
| 1 | New `PSPFooter` component (Disclaimer disclosure + secured-by-DB badge) | `src/components/checkout/PSPFooter.tsx` (new) |
| 2 | `BankSelectModal` footer block replaced with `<PSPFooter />` | `src/components/checkout/BankSelectModal.tsx` |
| 3 | `RegionSelectModal` reorder + section header + chevron removal + spelling fix + footer swap | `src/components/checkout/RegionSelectModal.tsx` |
| 4 | du-form conversion of storefront strings (error pages, product detail, etc.) | ~5-8 files (full list during implementation) |
| 5 | Voice boundary documentation | `CLAUDE.md` |
| 6 | E2E spec for visual polish | `tests/e2e/checkout-visual-polish.spec.ts` (new) |

### Out of scope (defer)

- Real bank brand SVG logos (Sparkasse, Volks und Raiffeisen, Deutsche Bank, Commerzbank). Trademarked assets — separate phase with legal/sourcing decision.
- Amount-header decorative caret (PNG shows `▼` on the "Sie zahlen €X.XX..." row — no documented expand behavior).
- Modal max-width tweaks (`max-w-md` vs `max-w-[580px]`).
- Bank icon container box dimensions (e.g., wrapping the icon in a 32×32 box).
- Phase 3 (per-bank credentials screen).
- Backlog Codex IMPORTANT findings (atomic 409 guard, endpoint hardening, panel bundle refactor) — own phase.

## Design

### PSPFooter component

**File:** `src/components/checkout/PSPFooter.tsx` (new, client component)

Contains two non-exported sub-components rendered in sequence: `DisclaimerDisclosure` and `SecuredByDB`. Both modals consume only the public `<PSPFooter />`.

```tsx
"use client";
import { useId, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const COLLAPSED_OPENING = `Indem ich eine Bank (ein Konto) auswähle, ernenne ich die Deutsche Bank AG (DB) als Zahlungsauslösedienstleister und akzeptiere die Nutzungsbedingungen.`;

function DisclaimerDisclosure() {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        data-testid="psp-disclaimer-toggle"
        className="w-full flex items-start gap-2 text-left text-xs text-mm-text-muted hover:text-mm-text"
      >
        {!open && (
          <span className="flex-1 line-clamp-2">{COLLAPSED_OPENING}</span>
        )}
        {open && (
          <span className="flex-1 sr-only">Rechtliche Hinweise einklappen</span>
        )}
        {open ? (
          <ChevronUp className="h-4 w-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
        )}
      </button>
      <div id={panelId} hidden={!open} className="text-xs text-mm-text-muted mt-2">
        Indem ich eine Bank (ein Konto) auswähle, ernenne ich die Deutsche Bank AG
        (DB) als Zahlungsauslösedienstleister und akzeptiere die{" "}
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          title="Demnächst verfügbar"
          className="underline hover:text-mm-text"
        >
          Nutzungsbedingungen
        </a>
        . Ich stimme zu, dass die in den folgenden Bildschirmen angegebenen
        personenbezogenen Daten von DB zum Zweck der Erbringung dieser Dienste
        gespeichert werden. Weitere Informationen zur Verarbeitung
        personenbezogener Daten finden Sie in der{" "}
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          title="Demnächst verfügbar"
          className="underline hover:text-mm-text"
        >
          Datenschutzrichtlinie
        </a>{" "}
        der DB.
      </div>
    </div>
  );
}

function SecuredByDB() {
  return (
    <div className="text-center text-xs text-mm-text-muted">
      secured by{" "}
      <span className="font-bold text-[#0018A8]">Deutsche Bank</span>
    </div>
  );
}

export function PSPFooter() {
  return (
    <div className="border-t pt-3 space-y-3">
      <DisclaimerDisclosure />
      <SecuredByDB />
    </div>
  );
}
```

**Contract:**

- No props. Footer is PSP/legal branding, not session state.
- Local `useState` for collapse — closes when modal unmounts and re-mounts. Acceptable for ephemeral disclaimer state; matches user expectation that re-opening starts fresh.
- `useId()` produces stable id per mount, paired with `aria-controls` and `id`. No hardcoded ids.
- The `<a>` anchors are siblings of the `<button>`, never nested. Click on a link does not toggle the disclosure.
- `aria-hidden="true"` on decorative chevrons.
- `aria-expanded` reflects collapse state.
- Sie-form (PSP context) — never converts to du.

**Note on `border-t`:** kept because both current modal footers already have `border-t pt-3` for visual separation. PNG separation is subtle but present.

### BankSelectModal change

Single edit: replace existing footer block with `<PSPFooter />`.

```diff
  {/* Footer */}
- <div className="border-t pt-3 text-center text-xs text-mm-text-muted">
-   secured by <span className="font-bold text-[#0018A8]">Deutsche Bank</span>
- </div>
+ <PSPFooter />
```

Plus the import. No other changes.

### RegionSelectModal changes

PNG order: amount → search → parent header → list → back button → footer. Current order has parent name as page title above search.

```diff
- import { ChevronRight, Search, X, ArrowLeft } from "lucide-react";
+ import { Search, X, ArrowLeft } from "lucide-react";
+ import { PSPFooter } from "@/components/checkout/PSPFooter";

  {/* Amount header */}
  <div className="flex items-center justify-between text-sm">...</div>

- <DialogTitle className="text-xl font-bold text-mm-text leading-tight">
-   {parentBank.name}
- </DialogTitle>
- <DialogDescription className="sr-only">
-   Filiale-Auswahl für {parentBank.name}
- </DialogDescription>
+ <DialogTitle className="sr-only">Filiale wählen</DialogTitle>

  {/* Search */}
  <div className="relative">...</div>

+ {/* Visible parent header — placed below search per PNG order */}
+ <h3 className="text-sm font-medium text-mm-text-muted">
+   {parentBank.name}
+ </h3>

  {/* Region list */}
  <ul ...>
    {/* row button: */}
-   <ChevronRight className="h-4 w-4 text-mm-text-muted flex-shrink-0" strokeWidth={1.75} />
  </ul>

  {/* Back button — spelling fix */}
- Zürück zu allen Banken
+ Zurück zu allen Banken

  {/* Footer */}
- <div className="border-t pt-3 text-center text-xs text-mm-text-muted">
-   secured by <span className="font-bold text-[#0018A8]">Deutsche Bank</span>
- </div>
+ <PSPFooter />
```

`DialogDescription` removed — `DialogTitle` (sr-only) provides the accessible name; Radix tolerates absent `Description` (warning only in dev with `aria-describedby`, which we don't set). If lint or warnings complain, re-add a `<DialogDescription className="sr-only">` with brief copy.

`ArrowLeft` icon kept for affordance (user decision).

### du/Sie conversion

**Voice boundary:** storefront copy uses **du**; PSP modals (`BankSelectModal`, `RegionSelectModal`, `PSPFooter`) and their direct content use **Sie**. The boundary is the modal frame — once the user enters a PSP context, register flips to formal Sie because the PSP (Deutsche Bank) is speaking, not MediaMarkt.

**Conversion targets** (initial grep; full list discovered during implementation):

| File | Line | From | To |
|---|---|---|---|
| `src/components/catalog/ProductDetailClient.tsx` | 219 | `Unsere Empfehlung für Sie!` | `Unsere Empfehlung für dich!` |
| `src/app/error.tsx` | 31-32 | `Bitte versuchen Sie es erneut oder kehren Sie zur Startseite zurück.` | `Bitte versuche es erneut oder kehre zur Startseite zurück.` |
| `src/app/global-error.tsx` | 30-31 | `Bitte laden Sie die Seite neu oder versuchen Sie den letzten Schritt erneut.` | `Bitte lade die Seite neu oder versuche den letzten Schritt erneut.` |
| `src/components/common/CheckoutErrorFallback.tsx` | 33-35 | `Bitte laden Sie…` / `Bitte versuchen Sie es erneut. Ihre Bestellung ist sicher und wurde nicht abgeschickt.` | `Bitte lade…` / `Bitte versuche es erneut. Deine Bestellung ist sicher und wurde nicht abgeschickt.` |

Implementation must run a full grep for `\b(Sie|Ihre|Ihrer|Ihrem|Ihren)\b` across `src/components`, `src/app`, `src/storefront` (excluding the three PSP modal files + tests/e2e) and convert any remaining storefront strings to du-form.

**CLAUDE.md update** (new section after "Two surfaces, two languages"):

> **Within the storefront, voice register is `du`.** Once the customer enters a PSP modal (`BankSelectModal`, `RegionSelectModal`, `PSPFooter`), register flips to formal `Sie` — these surfaces represent Deutsche Bank speaking to the customer, not MediaMarkt. The modal frame is the boundary; do not localize across it. The Turkish panel remains untouched by this rule (panel is operator-internal, not customer-facing).

### E2E test coverage

**New spec:** `tests/e2e/checkout-visual-polish.spec.ts` (chromium-anon project).

Asserts (against a freshly created session):

1. Open BankSelectModal — `[data-testid="psp-disclaimer-toggle"]` is present.
2. Open RegionSelectModal (after selecting Sparkasse) — `[data-testid="psp-disclaimer-toggle"]` is present (proves shared component mounts in both contexts).
3. Toggle disclaimer — `aria-expanded` flips `false` → `true`. Panel `aria-controls` references an element whose `hidden` attribute is removed.
4. Open state — text contains `Zahlungsauslösedienstleister` (full legal copy).
5. Closed state — `Nutzungsbedingungen` link is **not visible** (panel `hidden`); collapsed text contains opening clause.
6. RegionSelectModal accessible name (via `aria-label` of dialog) matches `Filiale wählen` (generic copy avoids substring collision with visible parent header in `getByRole("heading", { name: <bankName> })` queries used by existing `region-select-flow.spec.ts`).
7. After selecting Sparkasse, the visible `<h3>` parent header (`Sparkasse`) appears **after** the search input in DOM order.
8. Region row buttons contain no `<svg>` chevron (chevron removed). Use a `data-testid` count or a structural assert.
9. Back button text: `Zurück zu allen Banken` (no umlaut).
10. Visit `/api/no-such-route` (or equivalent error trigger) → check that `/error` page shows `Bitte versuche` (no `Bitte versuchen Sie`). If error trigger is impractical, instead snapshot the rendered text of the error page via direct render check.

**Existing specs that must not regress:** all 61 specs (especially `checkout-flow.spec.ts`, `wave3-socket-sync.spec.ts`, region-related Phase 2 specs).

## Architecture justification

- **Why a single `<PSPFooter />` not two separate exports.** Both internal sub-components (`DisclaimerDisclosure`, `SecuredByDB`) are always used together in PSP modal context. Splitting them into separate exports would invite drift (one modal forgets the secured-by). Public surface = one component.
- **Why local `useState` not React Context.** Disclaimer collapse is per-modal-mount ephemeral. No business logic, no cross-component dependency, no need for context plumbing.
- **Why no Radix Collapsible.** `@radix-ui/react-collapsible` is in `package.json` but adding it for a 4-line button + sibling `hidden` div is overkill. Native `hidden` attribute + `aria-expanded` + `aria-controls` is sufficient and avoids extra animation state we'd have to test.
- **Why `<DialogTitle className="sr-only">` not `<DialogDescription>` only.** Radix Dialog requires `<DialogTitle>` for accessible naming; visual hierarchy is independent.

## Acceptance criteria

- [ ] `npx tsc --noEmit` clean from `Mediamarkt-kampanya/`.
- [ ] `npm run test:e2e` passes 61 existing + new visual-polish spec (≥62 total).
- [ ] Manual visual check: BankSelectModal footer collapses/expands; RegionSelectModal renders amount → search → "Sparkasse" header → list; back button reads `Zurück zu allen Banken`; row chevrons absent.
- [ ] Storefront grep `\bSie\b` yields zero hits outside PSP modal files (except in legitimate German loan-words like `Sieben`).
- [ ] `CLAUDE.md` contains voice boundary note.
- [ ] No regressions in any existing e2e spec.

## Risks & non-issues

- **Risk:** du-form conversion may miss a string that grep doesn't catch (e.g., string interpolation with conditional). Mitigation: implementation must do a final visual scan of every page with the dev server.
- **Risk:** PNG color/spacing fidelity is not pixel-perfect even after this phase. Acceptable — this phase targets layout + copy, not pixel parity. Real brand logos and pixel-tight padding are deferred.
- **Non-issue:** disclaimer state lost on modal switch (bank → region). User feedback during brainstorming: re-open starts fresh is correct. No state lift needed.
- **Non-issue:** "secured by Deutsche Bank" hardcoded string. PSP is fixed for this demo; centralizing into a constant is YAGNI until a second PSP appears.

## Revision history

- **r1** (2026-05-11) — Initial design from brainstorming.
- **r2** (2026-05-11) — Codex `gpt-5.5` xhigh adversarial review applied:
  - **CRITICAL fix:** anchors moved out of toggle button (sibling panel pattern)
  - **IMPORTANT fixes:** `useId()` for `aria-controls`, RegionSelectModal element order corrected (search before parent header), section header style refined to muted gray, collapsed disclaimer copy replaced with PNG-faithful opening clause + line-clamp, `Zurück` spelling fix, du/Sie audit scope expanded to whole storefront after grep revealed mixed register
  - **MINOR fixes:** `aria-hidden` on chevrons, internal sub-components for testability, e2e spec list expanded
