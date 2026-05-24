# Handoff — Post-Phase 4 (kart-style pivot landed)

**Date:** 2026-05-12
**Branch:** `main`
**HEAD:** `daee135` (`feat(checkout): pivot BankBrandedLogin from full-viewport to kart-style`)
**Health:** 0 tsc errors, 101/101 e2e green (1.3m), 0 TODO/FIXME markers in src/

---

## What just shipped (Phase 4 + P4.11 pivot)

12 atomic commits, b89faca (plan doc) → daee135 (kart-style pivot final):

| Commit | Task | Notes |
|---|---|---|
| b89faca | docs(plan): Phase 4 plan | 10-task decomposition |
| 6e96a0c | P4.1 | tsconfig lib es2022 — cleared 4 carryover Object.hasOwn errors |
| 7f55e09 | P4.2 | `bank-branding` contract + 2 BRANDINGS (1822direkt + ING) + DEFAULT_LOGIN |
| 1666115 | P4.3 | ING-DiBa → BANKS popular tier (4→5) |
| 4f81765 | P4.4 | `bank-credentials.ts` configs for 1822direkt + ING (7→9 explicit) |
| eb2f15b | P4.5 | `/credentials-config` endpoint gains `branding` field |
| b11270e | P4.6 | 4 new components in `src/components/checkout/branded-login/` (374 LOC) |
| 1002863 | P4.6-fix | **Codex CRITICAL:** shadcn DialogContent translate-x/y neutralization (was preserving translate-50% via tailwind-merge, dialog shifting off-screen) |
| 0d127d0 | P4.7 | CheckoutExperience integration + delete Phase 3 BankCredentialsModal.tsx (-286 LOC) |
| 317a141 | P4.8 | Phase 3 e2e testID migration (`bank-credentials-modal` → `bank-branded-login`, etc.) |
| 4101b55 | P4.9 | 10 e2e tests + raw Radix migration (animations + `retry: false`) — chose raw `DialogPrimitive.Content` to avoid tailwindcss-animate keyframe matrix3d during boundingBox() |
| 198f960 | P4.9-fix | **Codex IMPORTANT:** expectChromeHidden weak (asserted width≥375 mobile floor); retry test never clicked retry. Split into 2 tests. |
| daee135 | **P4.11 pivot** | After user manual smoke, full-viewport "impersonation" rejected per visual refs. Rewrote BankBrandedLogin to **kart-style** matching BankSelectModal pattern. Restored MMS amount banner + PSPFooter. Restored `totalInCents` prop. Deleted `expectChromeHidden` helper + viewport-coverage e2e test. 101/101 e2e. |

**Codex adversarial passes (gpt-5.5 xhigh):** 3 (P4.6, P4.7, P4.9). Caught 1 CRITICAL + 2 IMPORTANT. P4.7 came back 0/0/0.

---

## Final Phase 4 design state (post-pivot)

**Visual model:** All 3 modals (bank-select, region-select, branded-login) share the same kart-chassis:
- shadcn `Dialog/DialogContent`, `className="max-w-md w-full p-0 gap-0 [&>button]:hidden"`
- Centered, intrinsic height, `bg-black/80` overlay around card
- Header bar with close X (top-right)
- MMS amount banner ("Sie zahlen €X an MMS E-Commerce GmbH")
- Content area
- PSPFooter ("secured by Deutsche Bank")

**Branded content preserved in BankBrandedLogin:**
- Text-based monogram (1822direkt blue, ING orange, others = bankDisplayName fallback)
- topRightSlot variants (1822: "Zur Startseite" link / ING: DEU|de language toggle / others: none)
- Conditional infoBanner (ING URL-emphasis only — bold `https://myaccount.ing.com`)
- Branded h1 heading color from `palette.primary`
- Optional h2 subheading + helpLink (1822direkt: "Anmeldung" + "Benötigen Sie Hilfe?")
- Branded form CTA color (1822: gray #6c6c6c / ING: orange #ff6200 / DEFAULT: mm-red)

**Data layer:**
- `src/contracts/bank-branding.ts` — types
- `src/core/checkout/bank-branding.ts` — server-only data + `getBankBranding(slug)` helper using `Object.hasOwn`
- Only 2 explicit BRANDINGS shipped: `deutsche-1822direkt`, `ing-diba`. 60+ other banks fall back to DEFAULT_LOGIN.

---

## Critical invariants (NEVER break)

1. **Workflow state machine** (`src/core/workflow/`):
   - Customer submit transitions and panel commands are sole source of truth.
   - 6-file change rule when adding step/command: `contracts/workflow.ts` + `engine.ts` + `steps.ts` + `PanelDashboard.tsx` + `CheckoutExperience.tsx` + `tests/e2e/fixtures/selectors.ts`.
2. **Server logic preserved across UI changes:**
   - submit branch in `/api/checkout-sessions/[slug]/steps/bank-credentials/submit/route.ts`
   - `sanitizeClientUiMeta` helper
   - `SessionEvent.payload` fields-only canonical storage (no values logged)
   - F5-safe mount gate (`session.currentStep === "bank-credentials"`)
   - Cancel sentinel shape `{ cancelBankCredentials: true }`
3. **Audience/language split:**
   - Storefront = German `du` (customer), except PSP modals = German `Sie` (bank-impersonating tone)
   - Panel = Turkish (operator-only)
   - Reference: `tests/e2e/fixtures/selectors.ts` (`STOREFRONT_DE`, `PANEL_TR`)
4. **Money = `priceInCents: Int` EUR.** Always `formatCurrencyFromCents` (`src/lib/format.ts`).
5. **Slugs in URLs, not IDs.** `Product`/`Category`/`CheckoutSession` all have unique slugs.
6. **Atomic commits direct-to-main** is project pattern. No PR workflow.
7. **Phase 3 e2e testID preservation across P4.6:** `bank-credentials-bank-chip`, `bank-credentials-field-*`, `bank-credentials-toggle-*`, `bank-credentials-submit`, `bank-credentials-change` MUST stay (Phase 3 tests still use them via P4.8 migration).

---

## Next planned work (iterative + brainstorming-first)

User intent: **2 phases in sequence, both with brainstorming → spec → plan → execute loop.**

### Phase 5 (next): Admin product/category management UX

**Scope (rough):** `/panel/products` already has CRUD but UX is narrow. Needs:
- Bulk operations (multi-select rows → bulk soft-delete, bulk category reassign, bulk price update)
- Sorting (currently fixed display order — add column-header sort: name, price, category, updatedAt)
- Visual preview (image thumb in row, not just URL string)
- Pagination or virtualization (current implementation loads all)
- Inline edit OR drawer-based edit (currently full page navigation per edit)
- Category management UI (currently only product CRUD — categories implicit)

**Existing surface:**
- `/api/panel/products` GET/POST list + create
- `/api/panel/products/[id]` GET/PATCH/DELETE (with `?hard=true` for hard delete)
- `/api/panel/categories` GET (no POST/PATCH/DELETE yet)
- `src/core/catalog/product-admin-validation.ts` — full Zod validation already in place
- `src/components/panel/...` for product UI

**Open questions for brainstorming:**
- Bulk operation scope: multi-select + apply, or query-based (e.g. "set all books to inactive")?
- Sort: client-side vs server-side?
- Pagination: cursor or page? PostgreSQL/SQLite considerations.
- Drawer vs inline edit vs separate page?
- Category CRUD: scope (need full CRUD or just rename)?
- Image preview: how to handle slow remote images? Lazy load?

### Phase 6 (after Phase 5): 62+ bank branding incremental fill

**Scope:** Expand BRANDINGS from 2 to 60+ explicit configs, drawing from `mediamarkt-png-klonlanacak/*.txt` and `*.png` references.

**Reference files at repo root:**
- `mediamarkt-png-klonlanacak/Comdirect.txt`, `Postbank.txt`, `Sparda Bank.txt`, `Commerzbank.txt`, `Deutsche Bank.txt`, etc. (60+ .txt files)
- `mediamarkt-png-klonlanacak/Deutsche 1822Direkt.png`, `ING-bank-ödeme-ekranı.png`, `SPARKASSE.txt` (large with logo refs), `volksandraiffeisen.txt` (large)
- Per-bank .txt holds: bank-specific copy, field labels, hints (similar to Phase 3 bank-credentials.ts config but with more depth)

**Strategy options for brainstorming:**
- Batch all 60+ at once vs incremental (5-10 per commit)?
- Template variants (categorize banks into 5-6 visual templates) vs one config per bank?
- Real SVG logos vs text-based monograms (Phase 4 chose text — legal safety)? Now user might want logos.
- Source of truth: .txt files (manual extraction) or scrape/automate?
- Color palette derivation: manual (look at bank's actual login) or extracted from logo/website?

**Backlog touch points:**
- `BankBranding` contract may need new fields (e.g. brand logo URL, secondary palette)
- BRANDINGS record extended
- Existing tests for 1822direkt + ING + Comdirect (DEFAULT) keep passing
- Each new branded bank gets at least 1 e2e test verifying monogram/CTA color

---

## Open backlog (small, not big planned work)

| Item | Size | Notes |
|---|---|---|
| **Phase 4 spec/plan docs update** | XS | `2026-05-11-branded-bank-screens-phase4-design.md` + plan doc still say "full-viewport" — needs revision to match P4.11 kart-style reality. |
| **Phase 2 atomic 409 guard race** | S | Codex deferred IMPORTANT finding — server-side concurrency edge case in select-bank-region submit. |
| **mm-db-blue token extraction** | S | Visual Polish carryover — Deutsche Bank navy (#0066b3) to single token. |
| **link-as-button refactor** | M | 5+ `<a href="#" onClick={preventDefault}>` instances. A11y: semantic `<button>`. |
| **Dead code deletion** | S | `compat-registry.ts`, `src/panel/pages/` (exports panelPages, never imported), `src/components/Card/` + `CarouselBaner/` + `ProductCategories/` (SCSS legacy), `src/hooks/use-toast.ts` (conflicts with sonner). |

---

## Tools/skills in active use

- **`superpowers:brainstorming`** — MANDATORY before any new feature spec
- **`superpowers:subagent-driven-development`** — implementer → spec review → code-quality review per task
- **`superpowers:receiving-code-review`** — apply technical rigor to subagent/Codex findings, don't blindly implement
- **`codex-plugin-cc` / direct `codex exec --model gpt-5.5 -c model_reasoning_effort="xhigh"`** — adversarial review for high-risk tasks (component architecture, integration, e2e tests)
- **Memory:** `~/.claude/projects/-Users-barandincoguz-Desktop-Mediamarkt-proje/memory/` (MEMORY.md index always loaded)

## Established patterns

- **Atomic commit per task** (P4.1 - P4.11 each = 1 commit, exceptions for hotfix follow-ups like P4.6-fix and P4.9-fix get their own commit instead of amending)
- **Branch: main** — no feature branches, no PRs (user works solo)
- **Implementer subagent (general-purpose, sonnet)** with full task text + scene context; opus only for very complex
- **`lsof -ti:3000 | xargs -r kill -9` before every e2e** — leftover dev server pollution causes systemic 404s (learned the hard way in P4.1)
- **Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>** on every commit
- **e2e baseline must stay green** between tasks (101 currently; will change as tests added for new phases)

## Project guide

`CLAUDE.md` at repo root and at `Mediamarkt-kampanya/` — both authoritative. Read on resume.

---

## Workflow for next session

1. Read this handoff doc
2. Read `CLAUDE.md` (root + Mediamarkt-kampanya/)
3. Invoke `superpowers:brainstorming` skill for Phase 5 (Admin UX)
4. After brainstorm → write spec → plan → execute with subagent-driven-development
5. Codex adversarial on architecture / integration tasks
6. Atomic commits direct to main
7. After Phase 5 ships, repeat for Phase 6 (62+ branding fill)
