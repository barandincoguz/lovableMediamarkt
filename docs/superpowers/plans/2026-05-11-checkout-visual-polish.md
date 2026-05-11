# Checkout Visual Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tighten visual fidelity of Direktüberweisung checkout flow (PSPFooter component + RegionSelectModal layout fixes + storefront-wide du-form voice conversion) per spec `docs/superpowers/specs/2026-05-11-checkout-visual-polish-design.md` (r3).

**Architecture:** Three discrete client-side improvements + voice audit + e2e coverage. New shared `<PSPFooter />` (collapsible disclaimer + secured-by badge) consumed by both `BankSelectModal` and `RegionSelectModal`. RegionSelectModal reorders to PNG layout (amount → search → small parent header → list). All storefront copy converts to du-form except the three PSP modal files (which stay Sie). Closes one Phase 2 spelling bug (`Zürück` → `Zurück`). Zero functional changes — no workflow steps, API routes, or DB schema touched.

**Tech Stack:** Next.js 14, React 18 (`useId`, `useState`), Tailwind, Radix Dialog (already in `@/components/ui/dialog`), `lucide-react` (`ChevronDown`, `ChevronUp`), Playwright e2e. No new dependencies.

**Spec baseline:** `main` @ `204c4e3` (post r3 spec commit). All 61 e2e tests must remain green.

**Voice rule (from spec):** Storefront copy = **du**; PSP modals (`BankSelectModal`, `RegionSelectModal`, `PSPFooter`) = **Sie**. Boundary is the modal frame.

---

## File map

**Create:**
- `Mediamarkt-kampanya/src/components/checkout/PSPFooter.tsx` — shared footer (DisclaimerDisclosure + SecuredByDB)
- `Mediamarkt-kampanya/tests/e2e/checkout-visual-polish.spec.ts` — new e2e coverage

**Modify:**
- `Mediamarkt-kampanya/src/components/checkout/BankSelectModal.tsx:137-140` — replace footer block with `<PSPFooter />`, add import
- `Mediamarkt-kampanya/src/components/checkout/RegionSelectModal.tsx` — multiple edits: imports, DialogTitle to sr-only generic, remove DialogDescription, move parent header below search as `<h3>`, remove `ChevronRight` from rows, fix `Zürück`→`Zurück`, replace footer with `<PSPFooter />`
- `Mediamarkt-kampanya/src/components/catalog/ProductDetailClient.tsx:219` — `Sie` → `dich`
- `Mediamarkt-kampanya/src/app/error.tsx:31-32` — `Sie` → du-form
- `Mediamarkt-kampanya/src/app/global-error.tsx:30-31` — `Sie` → du-form
- `Mediamarkt-kampanya/src/components/common/CheckoutErrorFallback.tsx:34-35` — `Sie` + `Ihre` → du-form
- `CLAUDE.md` — append voice-boundary section after "Two surfaces, two languages"

**Verification commands** (run from `Mediamarkt-kampanya/`):
- `npx tsc --noEmit` — must be clean after every task
- `npm run test:e2e` — must be green after every task

---

## Task VP.1: Create `PSPFooter.tsx` (component skeleton)

**Files:**
- Create: `Mediamarkt-kampanya/src/components/checkout/PSPFooter.tsx`

**Why first:** Both consumer modals (BankSelectModal, RegionSelectModal) need this component to exist before they can import it. No tests yet — VP.4 covers e2e once it's wired in.

- [ ] **Step 1.1: Create the file**

Write `Mediamarkt-kampanya/src/components/checkout/PSPFooter.tsx`:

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
          <ChevronUp
            className="h-4 w-4 flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />
        ) : (
          <ChevronDown
            className="h-4 w-4 flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />
        )}
      </button>
      <div
        id={panelId}
        hidden={!open}
        data-testid="psp-disclaimer-panel"
        className="text-xs text-mm-text-muted mt-2"
      >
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

- [ ] **Step 1.2: TypeScript check**

Run from `Mediamarkt-kampanya/`:
```bash
npx tsc --noEmit
```
Expected: clean (no errors).

- [ ] **Step 1.3: E2E baseline** (component not yet consumed — must remain green)

Run from `Mediamarkt-kampanya/`:
```bash
npm run test:e2e
```
Expected: 61 passed.

- [ ] **Step 1.4: Commit**

```bash
git add Mediamarkt-kampanya/src/components/checkout/PSPFooter.tsx
git commit -m "$(cat <<'EOF'
feat(checkout): PSPFooter shared component (disclaimer + secured-by)

Collapsible Deutsche Bank legal disclaimer + secured-by badge as a
single import surface for both BankSelectModal and RegionSelectModal.
Disclosure uses useId() + aria-expanded/aria-controls + sibling
hidden panel (anchors are siblings of the toggle button, not nested).

Sub-components are file-private (DisclaimerDisclosure + SecuredByDB);
public surface is just <PSPFooter />.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task VP.2: Wire `PSPFooter` into `BankSelectModal`

**Files:**
- Modify: `Mediamarkt-kampanya/src/components/checkout/BankSelectModal.tsx`

**Goal:** Replace existing footer block (single-line "secured by Deutsche Bank") with `<PSPFooter />`. Surface gains the collapsible disclaimer.

- [ ] **Step 2.1: Add import**

In `BankSelectModal.tsx`, after existing imports (after line 10):

```diff
  import { formatCurrencyFromCents } from "@/lib/format";
+ import { PSPFooter } from "@/components/checkout/PSPFooter";
```

- [ ] **Step 2.2: Replace footer block**

Replace lines 137-140 (the existing footer div):

```diff
-          {/* Footer */}
-          <div className="border-t pt-3 text-center text-xs text-mm-text-muted">
-            secured by <span className="font-bold text-[#0018A8]">Deutsche Bank</span>
-          </div>
+          {/* Footer — shared PSP disclaimer + secured-by */}
+          <PSPFooter />
```

- [ ] **Step 2.3: TypeScript check**

```bash
cd Mediamarkt-kampanya && npx tsc --noEmit
```
Expected: clean.

- [ ] **Step 2.4: E2E regression**

```bash
npm run test:e2e
```
Expected: 61 passed (no test asserts on the bank-modal footer text yet).

- [ ] **Step 2.5: Commit**

```bash
git add Mediamarkt-kampanya/src/components/checkout/BankSelectModal.tsx
git commit -m "$(cat <<'EOF'
feat(checkout): mount PSPFooter in BankSelectModal

Replaces the single-line secured-by footer with the shared PSPFooter
component. Bank modal now shows a collapsible Deutsche Bank legal
disclaimer above the secured-by badge.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task VP.3: RegionSelectModal layout, spelling, chevron, footer

**Files:**
- Modify: `Mediamarkt-kampanya/src/components/checkout/RegionSelectModal.tsx`

**Goal:** Match PNG layout: amount → search → small parent header → list. Drop row chevrons. Fix `Zurück` spelling. Swap footer for `<PSPFooter />`. `<DialogTitle>` becomes generic sr-only `Filiale wählen` (avoids heading collision with visible `<h3>{parentBank.name}</h3>` per spec r3).

- [ ] **Step 3.1: Update imports**

```diff
- import { ChevronRight, Search, X, ArrowLeft } from "lucide-react";
+ import { Search, X, ArrowLeft } from "lucide-react";

  import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
  import { Input } from "@/components/ui/input";
  import { type Bank } from "@/core/checkout/banks";
  import { BankIcon } from "@/components/checkout/bank-logos";
  import { formatCurrencyFromCents } from "@/lib/format";
+ import { PSPFooter } from "@/components/checkout/PSPFooter";
```

`DialogDescription` import is no longer used — remove from the import list as well:

```diff
- import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
+ import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
```

- [ ] **Step 3.2: Replace `DialogTitle` block + remove `DialogDescription`**

In the JSX, find the current title block (around lines 102-107):

```diff
-          {/* Parent bank name */}
-          <DialogTitle className="text-xl font-bold text-mm-text leading-tight">
-            {parentBank.name}
-          </DialogTitle>
-          <DialogDescription className="sr-only">
-            Filiale-Auswahl für {parentBank.name}
-          </DialogDescription>
+          <DialogTitle className="sr-only">Filiale wählen</DialogTitle>
```

- [ ] **Step 3.3: Add visible parent header BELOW search**

After the `Search` input block (after the closing `</div>` of the search relative wrapper, before the `Region list` `<ul>`):

```diff
            <Input
              data-testid="region-search-input"
              placeholder="Bank oder Filiale suchen"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 h-10 rounded-sm border-mm-border"
            />
          </div>

+         {/* Visible parent header — placed below search per PNG order */}
+         <h3
+           data-testid="region-parent-header"
+           className="text-sm font-medium text-mm-text-muted"
+         >
+           {parentBank.name}
+         </h3>

          {/* Region list */}
          <ul className="max-h-[55vh] overflow-y-auto divide-y divide-mm-border">
```

- [ ] **Step 3.4: Remove ChevronRight from region rows**

Inside the region row map (around lines 147-163), remove the chevron:

```diff
              filtered.map((region) => (
                <li key={region.slug}>
                  <button
                    type="button"
                    data-testid={`region-row-${region.slug}`}
                    onClick={() => onSelect(region.slug)}
                    disabled={isPending}
                    className="w-full flex items-center gap-3 px-2 py-3 hover:bg-mm-summary text-left disabled:opacity-50"
                  >
                    <BankIcon icon="generic" />
                    <span className="flex-1 font-medium text-mm-text">{region.name}</span>
-                   <ChevronRight
-                     className="h-4 w-4 text-mm-text-muted flex-shrink-0"
-                     strokeWidth={1.75}
-                   />
                  </button>
                </li>
              ))}
```

- [ ] **Step 3.5: Fix `Zürück`→`Zurück` spelling in back button**

Around line 175:

```diff
            disabled={isPending}
            className="w-full h-11 rounded-full bg-mm-summary hover:bg-mm-border text-mm-text font-medium flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
-           Zürück zu allen Banken
+           Zurück zu allen Banken
          </button>
```

- [ ] **Step 3.6: Replace footer block**

At the bottom of the modal content (around lines 178-181):

```diff
-          {/* Footer */}
-          <div className="border-t pt-3 text-center text-xs text-mm-text-muted">
-            secured by <span className="font-bold text-[#0018A8]">Deutsche Bank</span>
-          </div>
+          {/* Footer — shared PSP disclaimer + secured-by */}
+          <PSPFooter />
```

- [ ] **Step 3.7: TypeScript check**

```bash
cd Mediamarkt-kampanya && npx tsc --noEmit
```
Expected: clean.

- [ ] **Step 3.8: E2E regression — known sensitive specs**

```bash
npx playwright test region-select-flow.spec.ts wave3-socket-sync.spec.ts -x
```

`region-select-flow.spec.ts:17` calls `getByRole("heading", { name: "Sparkasse" })`. With spec r3's generic `Filiale wählen` DialogTitle, only the visible `<h3>Sparkasse</h3>` matches → still passes.

`region-select-flow.spec.ts:62` (`Zurück zu allen Banken returns to bank-select modal`) — the test name and the assertion both already use the corrected spelling `Zurück`, so flipping the production string makes them match. Verify it still passes.

Expected: all matched specs pass.

- [ ] **Step 3.9: Full E2E regression**

```bash
npm run test:e2e
```
Expected: 61 passed.

- [ ] **Step 3.10: Commit**

```bash
git add Mediamarkt-kampanya/src/components/checkout/RegionSelectModal.tsx
git commit -m "$(cat <<'EOF'
feat(checkout): align RegionSelectModal layout to PNG + fix Zurück typo

- Reorder: amount → search → parent header → list (PNG-faithful)
- Parent bank name moves from page-title <DialogTitle> to small
  muted <h3> placed below the search input
- DialogTitle becomes generic sr-only "Filiale wählen" (avoids
  substring collision with the new visible heading in
  getByRole("heading", { name: <bankName> }) test queries)
- Remove ChevronRight from region rows (PNG shows none)
- Fix Phase 2 spelling bug: Zürück → Zurück
- Replace inline footer with shared <PSPFooter />

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task VP.4: New e2e spec for visual polish

**Files:**
- Create: `Mediamarkt-kampanya/tests/e2e/checkout-visual-polish.spec.ts`

**Goal:** Cover the 10 assertions from the spec's E2E coverage section. All assertions are against `chromium-anon` project (no panel auth needed). Each test creates its own session and cleans up in `finally`.

- [ ] **Step 4.1: Write the new spec file**

Write `Mediamarkt-kampanya/tests/e2e/checkout-visual-polish.spec.ts`:

```ts
import { test, expect } from "@playwright/test";
import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";

test.describe("Visual polish — PSPFooter shared component", () => {
  test("BankSelectModal mounts PSPFooter with collapsed disclaimer", async ({
    page,
  }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      const toggle = page.getByTestId("psp-disclaimer-toggle");
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");

      // Panel is hidden in collapsed state.
      const panel = page.getByTestId("psp-disclaimer-panel");
      await expect(panel).toBeHidden();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("RegionSelectModal mounts the same PSPFooter", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      // Same testid present in region modal context — proves shared component.
      await expect(page.getByTestId("psp-disclaimer-toggle")).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("disclaimer toggle expands and collapses", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      const toggle = page.getByTestId("psp-disclaimer-toggle");
      const panel = page.getByTestId("psp-disclaimer-panel");

      // Open
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(panel).toBeVisible();
      await expect(panel).toContainText("Zahlungsauslösedienstleister");
      await expect(panel.getByRole("link", { name: "Nutzungsbedingungen" })).toBeVisible();
      await expect(panel.getByRole("link", { name: "Datenschutzrichtlinie" })).toBeVisible();

      // Collapse
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(panel).toBeHidden();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Visual polish — RegionSelectModal layout", () => {
  test("parent header appears below search input", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      const search = page.getByTestId("region-search-input");
      const header = page.getByTestId("region-parent-header");

      await expect(search).toBeVisible();
      await expect(header).toBeVisible();
      await expect(header).toHaveText("Sparkasse");

      // DOM order: search bounding box top is above the header bounding box top.
      const searchBox = await search.boundingBox();
      const headerBox = await header.boundingBox();
      expect(searchBox).not.toBeNull();
      expect(headerBox).not.toBeNull();
      expect(searchBox!.y).toBeLessThan(headerBox!.y);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("region rows render without chevron", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({
        timeout: 5_000,
      });
      // Wait for fetch to resolve so real rows render.
      await expect(
        page.getByTestId("region-row-skeleton").first(),
      ).toBeHidden({ timeout: 5_000 });

      // Pick any visible region row and assert no ChevronRight icon.
      const firstRow = page
        .locator('[data-testid^="region-row-"]')
        .filter({ hasNot: page.getByTestId("region-row-skeleton") })
        .first();
      await expect(firstRow).toBeVisible();
      // lucide-react renders ChevronRight as <svg class="lucide-chevron-right ...">
      await expect(firstRow.locator("svg.lucide-chevron-right")).toHaveCount(0);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("back button reads Zurück (no umlaut)", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      const backButton = page.getByTestId("region-back");
      await expect(backButton).toContainText("Zurück zu allen Banken");
      // Negative assertion: the umlaut form must be gone.
      await expect(backButton).not.toContainText("Zürück");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("DialogTitle is generic 'Filiale wählen' (sr-only)", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      // sr-only DialogTitle is in DOM but visually hidden; getByRole still finds it.
      await expect(
        page.getByRole("heading", { name: "Filiale wählen", exact: true }),
      ).toBeAttached();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Visual polish — du-form storefront copy", () => {
  test("error fallback renders du-form (no 'Bitte versuchen Sie')", async ({
    page,
  }) => {
    // Force CheckoutErrorFallback by visiting a checkout slug that doesn't
    // exist — the page-level error.tsx renders, which now uses du-form.
    await page.goto("/checkout/__nonexistent_session__");
    // Wait for either the error page or the storefront 404 — both go through
    // app/error.tsx in this codebase.
    const body = page.locator("body");
    // Negative assertion only — confirms removal of Sie-form.
    await expect(body).not.toContainText("Bitte versuchen Sie");
    await expect(body).not.toContainText("kehren Sie zur Startseite");
  });
});
```

- [ ] **Step 4.2: Run the new spec**

```bash
cd Mediamarkt-kampanya && npx playwright test checkout-visual-polish.spec.ts
```

Expected outcomes per test:
1. `BankSelectModal mounts PSPFooter with collapsed disclaimer` — PASS (PSPFooter wired in VP.2)
2. `RegionSelectModal mounts the same PSPFooter` — PASS (wired in VP.3)
3. `disclaimer toggle expands and collapses` — PASS (component logic from VP.1)
4. `parent header appears below search input` — PASS (VP.3 step 3.3)
5. `region rows render without chevron` — PASS (VP.3 step 3.4)
6. `back button reads Zurück` — PASS (VP.3 step 3.5)
7. `DialogTitle is generic 'Filiale wählen'` — PASS (VP.3 step 3.2)
8. `error fallback renders du-form` — **FAIL** (du-form conversion is VP.5)

Test 8 lagging by one task is intentional and gets fixed in VP.5. Note the FAIL count = 1 in this gate.

- [ ] **Step 4.3: Run full e2e**

```bash
npm run test:e2e
```
Expected: 68 passed, 1 failed = 69 total. The 1 failure is the du-form test in this new spec file (intentional — VP.5 fixes it). All 61 pre-existing tests stay green.

- [ ] **Step 4.4: Commit**

```bash
git add Mediamarkt-kampanya/tests/e2e/checkout-visual-polish.spec.ts
git commit -m "$(cat <<'EOF'
test(e2e): visual polish — PSPFooter, RegionSelectModal layout, du-form

8 new specs across 3 describe blocks:
- PSPFooter shared component mounts in both modals; disclosure
  toggles aria-expanded + panel visibility; legal copy contains
  Zahlungsauslösedienstleister + Nutzungsbedingungen +
  Datenschutzrichtlinie
- RegionSelectModal: parent header below search; region rows
  contain no chevron; back button reads Zurück; DialogTitle is
  generic sr-only "Filiale wählen"
- Storefront error fallback renders du-form (failing until VP.5)

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task VP.5: Storefront du-form conversion

**Files:**
- Modify: `Mediamarkt-kampanya/src/components/catalog/ProductDetailClient.tsx:219`
- Modify: `Mediamarkt-kampanya/src/app/error.tsx:31-32`
- Modify: `Mediamarkt-kampanya/src/app/global-error.tsx:30-31`
- Modify: `Mediamarkt-kampanya/src/components/common/CheckoutErrorFallback.tsx:34-35`

**Goal:** Convert all 4 known Sie/Ihr storefront occurrences to du-form. PSP modal files (`BankSelectModal`, `RegionSelectModal`, `PSPFooter`) keep Sie. After this task the test 8 from VP.4 passes.

**Pre-flight grep:** Before editing, confirm no additional storefront strings have been introduced since the spec was written.

- [ ] **Step 5.1: Run the audit grep**

```bash
cd Mediamarkt-kampanya && grep -rni --include="*.tsx" --include="*.ts" \
  -E "\b(Sie|Ihre|Ihrer|Ihrem|Ihren|laden Sie|versuchen Sie|geben Sie|wählen Sie)\b" \
  src/components src/app src/storefront 2>/dev/null \
  | grep -v "test\|spec\|//\|BankSelectModal\|RegionSelectModal\|PSPFooter\|panel/\|/panel\|Sieben\|Sieg" \
  | tee /tmp/du-sie-audit.txt
```

Expected output (4 entries — confirms scope is unchanged):
```
src/components/catalog/ProductDetailClient.tsx:219:          Unsere Empfehlung für Sie!
src/components/common/CheckoutErrorFallback.tsx:34:            ? "Bitte laden Sie die Seite neu, um fortzufahren."
src/components/common/CheckoutErrorFallback.tsx:35:            : "Bitte versuchen Sie es erneut. Ihre Bestellung ist sicher und wurde nicht abgeschickt."}
src/app/global-error.tsx:30:              Ein globaler Fehler ist aufgetreten. Bitte laden Sie die Seite neu
src/app/global-error.tsx:31:              oder versuchen Sie den letzten Schritt erneut.
src/app/error.tsx:31:          Die Seite konnte nicht korrekt geladen werden. Bitte versuchen Sie es
src/app/error.tsx:32:          erneut oder kehren Sie zur Startseite zurück.
```

If MORE entries appear, add them to the conversion list (apply same du-form rule) before continuing. If FEWER appear, someone has already converted — investigate before proceeding.

- [ ] **Step 5.2: Convert `ProductDetailClient.tsx`**

```diff
- <div className="text-[16px] font-bold text-mm-text">
-   Unsere Empfehlung für Sie!
- </div>
+ <div className="text-[16px] font-bold text-mm-text">
+   Unsere Empfehlung für dich!
+ </div>
```

- [ ] **Step 5.3: Convert `app/error.tsx`**

```diff
- <p className="text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6">
-   Die Seite konnte nicht korrekt geladen werden. Bitte versuchen Sie es
-   erneut oder kehren Sie zur Startseite zurück.
- </p>
+ <p className="text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6">
+   Die Seite konnte nicht korrekt geladen werden. Bitte versuche es
+   erneut oder kehre zur Startseite zurück.
+ </p>
```

- [ ] **Step 5.4: Convert `app/global-error.tsx`**

```diff
- <p className="text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6">
-   Ein globaler Fehler ist aufgetreten. Bitte laden Sie die Seite neu
-   oder versuchen Sie den letzten Schritt erneut.
- </p>
+ <p className="text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6">
+   Ein globaler Fehler ist aufgetreten. Bitte lade die Seite neu
+   oder versuche den letzten Schritt erneut.
+ </p>
```

- [ ] **Step 5.5: Convert `CheckoutErrorFallback.tsx`**

```diff
- <p className="text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6">
-   {hasExhaustedRetries
-     ? "Bitte laden Sie die Seite neu, um fortzufahren."
-     : "Bitte versuchen Sie es erneut. Ihre Bestellung ist sicher und wurde nicht abgeschickt."}
- </p>
+ <p className="text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6">
+   {hasExhaustedRetries
+     ? "Bitte lade die Seite neu, um fortzufahren."
+     : "Bitte versuche es erneut. Deine Bestellung ist sicher und wurde nicht abgeschickt."}
+ </p>
```

- [ ] **Step 5.6: Re-run audit grep — must return zero storefront hits**

```bash
cd Mediamarkt-kampanya && grep -rni --include="*.tsx" --include="*.ts" \
  -E "\b(Sie|Ihre|Ihrer|Ihrem|Ihren|laden Sie|versuchen Sie|geben Sie|wählen Sie)\b" \
  src/components src/app src/storefront 2>/dev/null \
  | grep -v "test\|spec\|//\|BankSelectModal\|RegionSelectModal\|PSPFooter\|panel/\|/panel\|Sieben\|Sieg"
```

Expected: empty output (PSPFooter's "finden Sie in der Datenschutzrichtlinie" is excluded by the grep filter; PSP modals are also filtered).

If non-empty, the new offender must be converted before commit.

- [ ] **Step 5.7: TypeScript check**

```bash
npx tsc --noEmit
```
Expected: clean.

- [ ] **Step 5.8: Full E2E — du-form test now passes**

```bash
npm run test:e2e
```
Expected: 69 passed (61 baseline + 8 new visual polish), 0 failed. The previously failing test from VP.4 now passes.

- [ ] **Step 5.9: Commit**

```bash
git add Mediamarkt-kampanya/src/components/catalog/ProductDetailClient.tsx \
        Mediamarkt-kampanya/src/app/error.tsx \
        Mediamarkt-kampanya/src/app/global-error.tsx \
        Mediamarkt-kampanya/src/components/common/CheckoutErrorFallback.tsx
git commit -m "$(cat <<'EOF'
refactor(storefront): convert error pages + product detail to du-form

Storefront copy uses du throughout; PSP modals (BankSelectModal,
RegionSelectModal, PSPFooter) keep Sie because that surface
represents Deutsche Bank speaking, not MediaMarkt. Boundary is
documented in CLAUDE.md (next commit).

- ProductDetailClient.tsx: "für Sie" → "für dich"
- app/error.tsx: "versuchen Sie / kehren Sie" → "versuche / kehre"
- app/global-error.tsx: "laden Sie / versuchen Sie" → "lade / versuche"
- CheckoutErrorFallback.tsx: "laden Sie / versuchen Sie / Ihre" → du-form

Closes the failing test from VP.4 (error fallback du-form check).

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task VP.6: CLAUDE.md voice boundary doc + final acceptance

**Files:**
- Modify: `CLAUDE.md`

**Goal:** Document the voice boundary so future contributors don't break the convention. Final acceptance check.

- [ ] **Step 6.1: Add the voice boundary section to CLAUDE.md**

In `CLAUDE.md`, find the existing section "### Two surfaces, two languages" (search for that heading). Insert this new section *immediately after* that section's last bullet/paragraph:

```markdown
**Within the storefront, voice register is `du`.** Once the customer enters a PSP modal (`BankSelectModal`, `RegionSelectModal`, `PSPFooter`), register flips to formal `Sie` — these surfaces represent Deutsche Bank speaking to the customer, not MediaMarkt. The modal frame is the boundary; do not localize across it. The Turkish panel is unaffected by this rule (panel is operator-internal, not customer-facing).

**Concretely:** error pages (`app/error.tsx`, `app/global-error.tsx`, `CheckoutErrorFallback`), product detail (`ProductDetailClient`), `PaymentMethodList`, and post-PSP checkout screens (`CheckoutExperience`'s success/retry/warning blocks) all use du-form. Only the three PSP modal files use Sie.
```

The exact insertion point is after the bullet that ends with `STOREFRONT_DE`, `PANEL_TR`) — keep that in sync when copy churns.`

- [ ] **Step 6.2: Verify the doc reads cleanly**

```bash
grep -A 8 "^### Two surfaces" CLAUDE.md
```
Expected: original section followed by the two new paragraphs about voice register.

- [ ] **Step 6.3: Run full acceptance gate**

From `Mediamarkt-kampanya/`:

```bash
npx tsc --noEmit && npm run test:e2e
```

Expected:
- TypeScript: clean
- E2E: 69 passed, 0 failed (61 baseline + 8 new visual polish)

- [ ] **Step 6.4: Manual visual smoke**

Start the dev server and walk the flow:

```bash
cd Mediamarkt-kampanya && npm run dev
```

Visit `http://127.0.0.1:3000/`, open DevTools console, then:

1. Add any product to cart, navigate to `/checkout`, click "Jetzt bestellen" to create a session.
2. On the checkout page: select **Direktüberweisung**.
3. Bank modal opens → footer shows the truncated single-line disclaimer + "secured by Deutsche Bank". Click the disclaimer caret → expands to full text with two underlined links.
4. Click **Sparkasse** → region modal opens. Verify order: amount → search → small "Sparkasse" header → list. Region rows have NO chevron on the right. Back button reads `Zurück zu allen Banken` (no umlaut). Same disclaimer footer expands here too.
5. Stop the dev server (Ctrl-C).

If anything looks wrong, debug before committing the doc.

- [ ] **Step 6.5: Commit doc + close phase**

```bash
git add CLAUDE.md
git commit -m "$(cat <<'EOF'
docs: voice boundary — storefront du, PSP modals Sie

Documents the convention enforced by the visual polish phase:
storefront copy uses du throughout; only the three PSP modal
files (BankSelectModal, RegionSelectModal, PSPFooter) use Sie
because they represent Deutsche Bank speaking. Turkish panel
is unaffected.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

- [ ] **Step 6.6: Phase summary**

After all tasks: 6 commits on top of `204c4e3`. 69/69 e2e tests green. `tsc --noEmit` clean. No DB migrations, no schema changes, no API surface changes. Spec acceptance criteria fully satisfied:
- ☑ tsc clean
- ☑ e2e suite green (61 baseline + 8 new visual polish specs)
- ☑ Manual visual: both modals show shared footer, region order correct, back button spelling fixed, no row chevrons
- ☑ Storefront `Sie` grep returns 0 storefront hits
- ☑ CLAUDE.md voice boundary documented

---

## Self-review (run before handoff)

**Spec coverage:**
- ☑ PSPFooter component: VP.1
- ☑ BankSelectModal swap: VP.2
- ☑ RegionSelectModal layout/spelling/chevron/footer: VP.3
- ☑ E2E coverage (10 assertions distilled to 8 tests across 3 describe blocks): VP.4
- ☑ du-form conversion: VP.5
- ☑ CLAUDE.md voice doc: VP.6

**Type consistency:** `<PSPFooter />` is the only public export, used identically in both consumer modals. `data-testid` names: `psp-disclaimer-toggle`, `psp-disclaimer-panel`, `region-parent-header` — all referenced consistently between component definition (VP.1, VP.3) and tests (VP.4).

**Placeholder scan:** none — all code blocks complete, all commands exact.

**Risk:** VP.4 deliberately leaves test 8 failing until VP.5 fixes it. Plan calls this out explicitly so the executor doesn't panic. If executing in subagent mode, brief the subagent for VP.4 that the failing test is intentional.
