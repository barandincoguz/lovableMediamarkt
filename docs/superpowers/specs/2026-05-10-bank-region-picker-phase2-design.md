# Bank Region Picker — Phase 2 Design

**Status:** Approved (2026-05-10)
**Predecessor:** Phase 1 — Direktüberweisung + bank-select (`2026-05-10-direktueberweisung-bank-select-design.md`, shipped at HEAD `4e11130`)
**Reference PNG:** `bankaya-tıkladıktan-sonra-bolgeler.png` (regional sub-bank picker mockup)
**Reference data:** `mediamarkt-png-klonlanacak/SPARKASSE.txt` (336 regions), `volksandraiffeisen.txt` (597 regions) — scraped HTML with `data-label` + `data-value` per `<li>`

## Goal

Add a **third checkout step** between `select-bank` and `processing-loading` that opens when the customer picks a parent bank flagged with `hasRegions: true` (currently Sparkasse + Volks and Raiffeisen). The step renders a modal listing the regional sub-banks for that parent, with search, a "Zürück zu allen Banken" back button (returns to bank list, preserves parent), an X close (full cancel back to `select-provider`), and forward submit on region click.

Other 61 banks (no `hasRegions`) continue to advance directly from `select-bank` to `processing-loading` — Phase 1 behavior unchanged for them.

## Background

Phase 1 introduced the `select-bank` step with 63 main banks and a `BANKS[i].hasRegions: boolean` flag (true for `sparkasse` and `volks-raiffeisen` only). The flag was a Phase 2 hook with no runtime effect. Phase 2 finally activates it: the submit route branches on `hasRegions`, transitioning to either the new `select-bank-region` step (region picker) or directly to `processing-loading` (legacy path for non-popular and Deutsche Bank / Commerzbank, which have no regional split).

The **uiMeta key removal pattern** (destructuring rest, never `: undefined`) and **server-driven modal open** (no useState for modal visibility) invariants from Phase 1 carry forward verbatim. Phase 2 extends both by adding a second uiMeta key (`selectedBankRegion`) and a third workflow step that renders a second modal.

The reset-flow regression fix from Phase 1 (commands route fully replaces uiMeta) covers `selectedBankRegion` automatically — no additional change needed there.

## Architecture decisions log

1. **Server-driven sub-state.** Region picker is a new workflow step (`select-bank-region`), not a client-side view inside `BankSelectModal`. Modal open derives from `currentStep`. F5 reload reliably restores the region picker. Panel observes the region phase via `STEP_LABELS` and the chip update.

2. **Single canonical config file.** `src/core/checkout/bank-regions.ts` exports `BANK_REGIONS: Record<string, Region[]>` as one module — Sparkasse + VR keys with their respective region arrays. ~1000 entries / ~80KB. Simpler than split files; bundle cost acceptable for a single-page checkout demo.

3. **Two separate uiMeta keys.** `uiMeta.selectedBank` (parent slug, set by Phase 1 select-bank submit) + `uiMeta.selectedBankRegion` (region slug, set by Phase 2 select-bank-region submit). The "Zürück zu allen Banken" button removes ONLY `selectedBankRegion` and keeps `selectedBank` (so the customer returns to bank list and the parent is still highlighted in panel chip context). The X / cancel removes BOTH keys.

4. **Three-way discriminated body** for `select-bank-region` submit: exactly one of `{regionSlug}` / `{back: true}` / `{cancel: true}`. Extends Phase 1's two-way XOR (`{bankSlug}` / `{cancel: true}`) with a third "back" intent for in-feature navigation.

5. **Single panel chip** showing both parent and region: `Sparkasse → Berliner Sparkasse` when both set; `Sparkasse` when only parent; `—` when empty. The existing `BankDataChip` component is updated; no new chip component is added.

6. **Region slug normalization.** Source data uses `DE_BerlinerSparkasse` PascalCase format. Phase 2 converts to snake-case (`berliner-sparkasse`) for consistency with Phase 1 BANKS slugs. The original ID is preserved as `Region.bankCode` for future API integration (e.g., real Direktüberweisung gateway).

7. **One-shot extraction script.** `scripts/extract-regions.ts` parses the two HTML files into `bank-regions.ts`. Both the script and its output are committed. Re-running the script overwrites the generated file deterministically. Not a hot path — runs only when the upstream HTML changes.

8. **No new socket events.** The existing `step-updated` (room) and `session-updated` (panel-observer) broadcasts cover the region step transitions. No protocol changes.

9. **No new migrations, no new routes.** Phase 2 only modifies the existing submit route's branching logic and adds new files under `src/core/checkout/`, `src/components/checkout/`, and `tests/e2e/`. Same guardrails as Phase 1.

## Workflow chain

```
intro
  → select-provider           (UNCHANGED — 8 method list, only Direktüberweisung active)
  → select-bank               (UNCHANGED — 63 main bank list, search modal)

  After select-bank submit, server branches on BANKS[bankSlug].hasRegions:
    hasRegions=true (Sparkasse, Volks and Raiffeisen)
      → select-bank-region    (NEW — modal with regional sub-banks)
          forward (regionSlug) → processing-loading
          back               → select-bank (parent preserved)
          cancel             → select-provider (everything cleared)
    hasRegions=false (other 61 banks)
      → processing-loading    (UNCHANGED — direct path)

  → processing-loading → ... → payment-success
```

## File structure

### New files (5)

| Path | Responsibility | LOC est. |
|---|---|---|
| `Mediamarkt-kampanya/src/core/checkout/bank-regions.ts` | `Region` interface (`slug`, `name`, `bankCode`) + `BANK_REGIONS` const + `getRegionsForBank(parentSlug)` + `getRegionBySlug(parentSlug, regionSlug)`. Pure TS. Generated by `scripts/extract-regions.ts`. | ~1000 (data-heavy, ~80KB) |
| `Mediamarkt-kampanya/src/components/checkout/RegionSelectModal.tsx` | shadcn Dialog. Header (parent bank name, cart amount). Search input. Scrollable region list (alphabetical). "Zürück zu allen Banken" button. X close. Disclaimer. Deutsche Bank footer. Reuses `BankIcon` (regions render generic Building2). | ~200 |
| `Mediamarkt-kampanya/scripts/extract-regions.ts` | One-shot Node/tsx script. Reads `mediamarkt-png-klonlanacak/SPARKASSE.txt` + `volksandraiffeisen.txt`, parses `data-label` + `data-value`, slugifies, writes `bank-regions.ts`. Manual invocation: `npx tsx scripts/extract-regions.ts`. | ~80 |
| `Mediamarkt-kampanya/tests/e2e/region-select-flow.spec.ts` | UI tests + multi-panel chip sync test. ~6 tests. | ~250 |
| `Mediamarkt-kampanya/tests/e2e/fixtures/bank-regions.ts` | `clickRegionInModal(page, slug)`, `backToBanks(page)`, `searchRegion(page, query)` helpers. | ~30 |

### Modified files (7)

| Path | Change |
|---|---|
| `Mediamarkt-kampanya/src/contracts/workflow.ts` | Insert `"select-bank-region"` into `WORKFLOW_STEPS` tuple at index 3 (between `"select-bank"` and `"checkout-identity"`). |
| `Mediamarkt-kampanya/src/core/workflow/engine.ts` | `submitTransitions`: add `"select-bank-region": "processing-loading"`. The existing `"select-bank": "processing-loading"` remains as the default — the conditional branch lives in the submit route, not the engine, because it requires reading the bank's `hasRegions` flag (engine is a pure step→step map, not data-aware). |
| `Mediamarkt-kampanya/src/core/workflow/steps.ts` | Add German title `"select-bank-region": "Wählen Sie Ihre Filiale"`. |
| `Mediamarkt-kampanya/src/components/panel/PanelDashboard.tsx` | Add `"select-bank-region": "Bölge Seçimi"` to `STEP_LABELS`. **Update `BankDataChip`** to render parent + region: read both `uiMeta.selectedBank` and `uiMeta.selectedBankRegion`; if both set, display `${parentName} → ${regionName}`; if only parent, display `${parentName}`; if neither, display `—`. The `data-testid="session-bank-chip"` stays on the same div. |
| `Mediamarkt-kampanya/src/components/checkout/CheckoutExperience.tsx` | Add new block immediately after `select-bank`: `{currentStep === "select-bank-region" && <RegionSelectModal ... />}`. Same orchestrator-only pattern as Phase 1. Update `getProgressStep` to include `"select-bank-region"` in the same group as `select-provider`/`select-bank`/`checkout-identity` (step 2 of 4). |
| `Mediamarkt-kampanya/src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit/route.ts` | **Two changes:** (a) Modify the existing `select-bank` forward path: instead of always advancing to `processing-loading`, look up the bank's `hasRegions` flag and advance to `select-bank-region` if true, else `processing-loading`. (b) Add a new `select-bank-region` branch with three-way discriminated body schema. Forward writes `selectedBankRegion`, advances to `processing-loading`. Back removes `selectedBankRegion` (destructuring rest), sets `currentStep = "select-bank"`. Cancel removes BOTH keys, sets `currentStep = "select-provider"`. |
| `Mediamarkt-kampanya/tests/e2e/fixtures/selectors.ts` | `STOREFRONT_DE.directTransfer`: add `regionSelectHeading` (parent bank name pattern), `backToBanksButton: "Zürück zu allen Banken"`, `regionDisclaimer: /Indem ich eine Bank/`. `PANEL_TR.stepLabels.selectBankRegion: "Bölge Seçimi"`. |

## Server validation

### `selectBankRegionBodySchema` (new, in submit route)

```ts
const selectBankRegionBodySchema = z
  .object({
    regionSlug: z.string().optional(),
    back: z.literal(true).optional(),
    cancel: z.literal(true).optional(),
  })
  .superRefine((data, ctx) => {
    const flags = [
      data.regionSlug !== undefined,
      data.back === true,
      data.cancel === true,
    ];
    const count = flags.filter(Boolean).length;
    if (count !== 1) {
      ctx.addIssue({
        code: "custom",
        message: "Provide exactly one of regionSlug, back, or cancel",
      });
    }
  });
```

**Region membership validation lives in the route handler** (not in `superRefine`), because it requires reading the session's current `selectedBank` to know which parent's region list to check against. Order in the route handler:

1. `safeParse` body via `selectBankRegionBodySchema` — rejects malformed XOR.
2. If `regionSlug` is set: read `session.uiMeta.selectedBank` (parent). If parent is missing → 400 (`"No parent bank selected"`). If `getRegionsForBank(parent).find(r => r.slug === regionSlug)` is falsy → 400 (`"Region does not belong to selected bank"`).
3. If `back` or `cancel`, no further validation needed.

### Existing `select-bank` branch — small modification

Currently in the route (Task 5 of Phase 1): forward path writes `selectedBank` and engine maps `select-bank → processing-loading`. Change: after writing `selectedBank`, read the bank's `hasRegions` flag from `BANKS`. If true, override `nextStep` from engine default to `"select-bank-region"`. Otherwise, default `processing-loading` stands.

```ts
// After existing forward-path write of selectedBank:
const bank = BANKS.find((b) => b.slug === bankSlug);
if (bank?.hasRegions) {
  nextStep = "select-bank-region";
}
```

## uiMeta lifecycle

| Action | Resulting `uiMeta` |
|---|---|
| select-bank forward (Sparkasse) | `{ selectedBank: "sparkasse", lastPayload: { bankSlug: "sparkasse" } }` |
| select-bank-region forward (Berliner Sparkasse) | `{ selectedBank: "sparkasse", selectedBankRegion: "berliner-sparkasse", lastPayload: { regionSlug: "berliner-sparkasse" } }` |
| select-bank-region back | `{ selectedBank: "sparkasse", lastPayload: { back: true } }` ← `selectedBankRegion` removed via `const { selectedBankRegion: _r, ...rest } = currentUiMeta` |
| select-bank-region cancel | `{ lastPayload: { cancel: true } }` ← `selectedBank` AND `selectedBankRegion` removed |
| select-bank-region forward to a different region (after first selection then back to picker) | `{ selectedBank: "sparkasse", selectedBankRegion: "erzgebirgssparkasse", lastPayload: { regionSlug: "erzgebirgssparkasse" } }` ← overwrite |
| reset-flow (panel) | `{ lastPanelCommand: "reset-flow", panelMessage: ... }` ← Phase 1 full-replacement clears both keys |

**Key invariant carried from Phase 1:** key removal uses destructuring rest (`const { selectedBankRegion: _r, ...rest } = currentUiMeta`), NEVER `selectedBankRegion: undefined`. The cancel test asserts `expect(body.uiMeta).not.toHaveProperty("selectedBankRegion")` — would fail for undefined.

## UI components

### `<RegionSelectModal />` (new)

Mirrors `BankSelectModal` structure (Phase 1, Task 3):

```tsx
interface RegionSelectModalProps {
  open: boolean;                     // hard-coded true at call site, parent && gates
  parentBank: Bank;                  // resolved from session.uiMeta.selectedBank
  totalInCents: number;
  onSelect: (regionSlug: string) => void;
  onBack: () => void;
  onCancel: () => void;
  isPending?: boolean;
}
```

Layout (matches PNG):

- shadcn `<Dialog>` with custom close button hidden (same `[&>button]:hidden` pattern as Phase 1).
- Header: amount line "Sie zahlen €X,XX an MMS E-Commerce GmbH" + chevron (decorative).
- Sub-header: parent bank name as `<DialogTitle>` (e.g. "Volks and Raiffeisen").
- Search input `data-testid="region-search-input"`, placeholder "Bank oder Filiale suchen".
- Scrollable `<ul>` of regions, alphabetical. Each row: `<button data-testid={`region-row-${region.slug}`} onClick={() => onSelect(region.slug)}>` containing `<BankIcon icon="generic" />`, region name, `<ChevronRight />`.
- Empty state when search has no matches: `data-testid="region-search-empty"` with "Keine Bank gefunden für ..." (same German copy as Phase 1).
- "Zürück zu allen Banken" `<button data-testid="region-back">` calls `onBack`.
- Disclaimer text: "Indem ich eine Bank (ein Konto) auswähle, ernenne ich die Deutsche Bank AG (DB) als Zahlungsauslösedienstleister..." (verbatim from PNG, may be truncated for Phase 2).
- Deutsche Bank footer.

Modal `onOpenChange={(next) => { if (!next) onCancel(); }}` — Esc / outside-click triggers full cancel (consistent with Phase 1's bank modal).

### `CheckoutExperience.tsx` orchestrator block (new)

```tsx
{session.currentStep === "select-bank-region" && (() => {
  const parentSlug = session.uiMeta?.selectedBank as string | undefined;
  const parent = parentSlug ? BANKS.find((b) => b.slug === parentSlug) : undefined;
  if (!parent) return null;  // defensive: should never happen if server is consistent
  return (
    <RegionSelectModal
      open={true}
      parentBank={parent}
      totalInCents={orderTotal}
      isPending={submitMutation.isPending}
      onSelect={(regionSlug) =>
        submitMutation.mutate({ stepKey: "select-bank-region", data: { regionSlug } })
      }
      onBack={() =>
        submitMutation.mutate({ stepKey: "select-bank-region", data: { back: true } })
      }
      onCancel={() =>
        submitMutation.mutate({ stepKey: "select-bank-region", data: { cancel: true } })
      }
    />
  );
})()}
```

The IIFE pattern is needed only because `parentBank` requires a side computation. Alternative: extract to a named component `RegionStepRenderer` if the orchestrator gets crowded.

## Panel chip update

`BankDataChip` (Phase 1) currently renders a single slug → name lookup. Phase 2 update:

```tsx
function BankDataChip({ slug, regionSlug }: { slug?: string | null; regionSlug?: string | null }) {
  const parentName = getBankNameBySlug(slug);
  const regionName = regionSlug && slug
    ? getRegionBySlug(slug, regionSlug)?.name
    : undefined;
  const display = parentName && regionName
    ? `${parentName} → ${regionName}`
    : parentName ?? slug ?? null;
  // ... same render branches as Phase 1, just with composed display string
}
```

Caller in `SessionRow`:

```tsx
<BankDataChip
  slug={s.uiMeta?.selectedBank as string | undefined}
  regionSlug={s.uiMeta?.selectedBankRegion as string | undefined}
/>
```

The `data-testid="session-bank-chip"` stays. Multi-panel sync test from Phase 1 transitively covers region updates because both submit and panel-observer broadcasts already fire on every step change.

## Testing strategy

**TDD strict** for the four behavior-changing parts (server `select-bank` branch, server `select-bank-region` branch, cancel/back semantics, panel chip composition). **Smoke commit** for the new config file (no consumer until UI is wired).

### Server tests (HTTP-only, in `region-select-flow.spec.ts` or extending `bank-select-validation.spec.ts`)

1. `select-bank with Sparkasse → currentStep is select-bank-region` (proves the new branch).
2. `select-bank with Postbank → currentStep is processing-loading` (proves no regression for non-region banks).
3. `select-bank-region forward valid region → 200, currentStep=processing-loading, selectedBankRegion written`.
4. `select-bank-region with unknown region for parent → 400`.
5. `select-bank-region with no parent in session → 400` (defensive).
6. `select-bank-region back → currentStep=select-bank, selectedBankRegion key absent, selectedBank preserved`.
7. `select-bank-region cancel → currentStep=select-provider, both keys absent`.
8. `select-bank-region rejects body with multiple flags (regionSlug + back) → 400`.

### UI tests (Playwright)

9. `Sparkasse click in bank modal → region modal opens with parent name visible`.
10. `region search filters case-insensitively`.
11. `region click → modal hidden, processing-loading heading visible`.
12. `Zürück zu allen Banken → bank-select modal returns, search field empty, parent still in session`.
13. `Esc on region modal → returns to select-provider (full cancel)`.

### Panel test

14. `After region selection, panel chip shows "Sparkasse → Berliner Sparkasse"` (single-panel + multi-panel sync via existing session-updated broadcast).

Total: 14 new tests. Phase 1 ended with 38 tests. Phase 2 target: **52 tests**.

## Slug normalization (region extraction)

Source HTML structure (one entry):

```html
<li data-label="Berliner Sparkasse" data-value="DE_BerlinerSparkasse">
```

Generated `Region` entry:

```ts
{ slug: "berliner-sparkasse", name: "Berliner Sparkasse", bankCode: "DE_BerlinerSparkasse" }
```

Slugify rules (mirror Phase 1 `slugify` from `src/lib/slugify.ts` if it exists, otherwise inline):
- Lowercase.
- German diacritics: ä→ae, ö→oe, ü→ue, ß→ss.
- Spaces and special chars → `-`.
- Collapse multiple `-` to one. Strip leading/trailing `-`.
- Collision handling: if two regions slugify to the same string within the same parent, append `-2`, `-3`, etc. (extraction script asserts on collisions and exits non-zero — manual review required).

Empty-state assertion in tests: at least 200 Sparkasse regions and at least 400 VR regions present after extraction (sanity check that the parser worked).

## Out of scope (future phases)

- **Real bank brand SVG logos** — Sparkasse/VR placeholder rectangles stay; replaced in a dedicated visual-polish phase.
- **Region grouping by Bundesland** (e.g., "Bayern", "Berlin") — PNG mockup shows flat alphabetical list; grouping is a future enhancement.
- **IBAN-based bank lookup** — the "Sie möchten Ihre IBAN verwenden?" link from Phase 1 stays placeholder.
- **Other popular banks getting regions** — only Sparkasse + VR have regional networks in the source data; Deutsche Bank / Commerzbank / others remain single-entity.
- **Region search by location / Bundesland** — Phase 2 search is name substring only.
- **Credential entry screen** (`Melden Sie sich bei Ihrer Bank an`, VR-NetKey + PIN, per the second PNG) — that's a downstream phase after region selection lands; Phase 2 advances to existing `processing-loading` UI.
- **Multi-panel sync test for region back/cancel** — covered transitively by Phase 1's session-updated broadcast; not duplicated.

## Implementation guardrails (carried from Phase 1)

1. **Modal open derived from currentStep, no useState.** RegionSelectModal `open={true}` hard-coded; parent `&&` gates. F5 must reliably restore.
2. **State orchestration in CheckoutExperience.** RegionSelectModal accepts callbacks, doesn't import session/mutation hooks directly.
3. **uiMeta key removal via destructuring rest.** Never `selectedBankRegion: undefined`. The back path destructures one key; cancel destructures two.
4. **Server validates against canonical config.** UI may render anything; server re-derives `getRegionsForBank(parent)` membership at validation time.
5. **No new migrations, no new socket events.** Reuse existing `session-updated` broadcast for panel sync.
6. **Six-place sync** (per CLAUDE.md): when adding `select-bank-region`, update workflow.ts, engine.ts, steps.ts, PanelDashboard.tsx, CheckoutExperience.tsx, selectors.ts. Plan must enumerate each.

## Change summary (for plan author)

- **Workflow:** 1 new step (`select-bank-region`) inserted between `select-bank` and `checkout-identity`.
- **Server:** 1 new schema, 1 conditional branch in existing `select-bank` path, 1 new `select-bank-region` branch with 3-way semantics.
- **UI:** 1 new modal component, 1 orchestrator block, 1 chip render-update.
- **Data:** 1 new config file (~80KB, generated), 1 extraction script.
- **Tests:** 14 new (5 server + 5 UI + 1 panel + 3 edge cases / regressions).
- **Estimated tasks for Phase 2 plan:** ~10 (vs Phase 1's 11). Slightly smaller scope.
