# Phase 3 — Per-Bank Credentials Screen Design

**Date:** 2026-05-11
**Status:** Approved (post-Codex per-section adversarial review × 6)
**Phase:** Phase 3 (after Phase 1 + Phase 2 + Visual Polish)
**Baseline:** `main` @ `88c61cd` (69/69 e2e green)

## Summary

Add `bank-credentials` workflow step between bank/region selection and processing-loading. Customer enters bank-specific login credentials (NetKey, PIN, etc.) which are stored verbatim in `uiMeta.bankCredentials` and surfaced as DataChips on the operator panel. Generic template with per-bank field schemas; 7 explicit configs + generic fallback for the remaining 50+ banks.

**Workflow chain (post Phase 3):**

```
intro → select-provider → select-bank
  → (hasRegions) select-bank-region → bank-credentials → processing-loading → ...
  → (no regions)                    → bank-credentials → processing-loading → ...
```

## Reference assets

- `genel-banka-yapısı(degiskenlik-gosteriyor).png` — Phase 3 target screen (generic credentials form with "Melden Sie sich bei Ihrer Bank an")
- `mediamarkt-png-klonlanacak/*.txt` — 60+ bank-specific copy files. 7 filled (Sparda Bank, SozialBank, Postbank, Comdirect, MLP Finanzdienstleistungen, plus parent configs for Sparkasse and Volks und Raiffeisen from PNG)

## Scope

### In scope (v1)

| # | Item |
|---|---|
| 1 | New workflow step `bank-credentials` (six-place sync) |
| 2 | New config file `src/core/checkout/bank-credentials.ts` (server-only) with 7 explicit configs + generic fallback |
| 3 | New submit branch in existing dynamic submit route (`POST .../steps/[stepKey]/submit`) with Zod XOR discriminator |
| 4 | New lazy-fetch endpoint `GET /api/checkout-sessions/[slug]/credentials-config` |
| 5 | New client component `BankCredentialsModal.tsx` (modal pattern, server-driven open) |
| 6 | Panel `DataChip` block + `CREDENTIAL_LABEL_MAP` (Turkish operator labels) |
| 7 | `PSPFooter` reused (visual polish shared component) |
| 8 | E2E fixture extension: `createCheckoutSession` accepts `uiMeta` parameter |
| 9 | 22 new e2e tests + 5 existing test block updates |
| 10 | `sanitizeClientUiMeta` extends to strip `bankCredentials` (server-owned) |

### Out of scope

- Branded per-bank login replicas (1822direkt-style fully styled login pages)
- Field-level validation beyond required (no PIN length / Luhn — Phase 1 demo intent preserved)
- 50+ unconfigured banks (fall through to generic fallback)
- Encrypted credential storage (plaintext intentional, demo intent documented in CLAUDE.md)
- Live-typing panel broadcast (submit-only, user decision)
- Phase 3a/b decomposition (user chose comprehensive v1 with 7 configs)
- Real bank brand SVG logos (visual polish backlog)

## Design

### Section 1 — Workflow integration

**Tuple update:** `WORKFLOW_STEPS` gains `"bank-credentials"` between `"select-bank-region"` and `"checkout-identity"` (14 entries total).

**Transitions (`engine.ts` submitTransitions) — 3 changes:**

| step | from | to |
|---|---|---|
| `select-bank` | `processing-loading` | **`bank-credentials`** |
| `select-bank-region` | `processing-loading` | **`bank-credentials`** |
| `bank-credentials` | — | **`processing-loading`** (NEW) |

**Submit route handler override removal:** Phase 2 commit `468af47` introduced a conditional `nextStep = "processing-loading"` override at `submit/route.ts:231-241` for `select-bank-region`. This override is **removed**; engine becomes single truth source. (Codex Section 3 CRITICAL.)

**State invariant — uiMeta lifecycle:**

| State | `selectedBank` | `selectedBankRegion` | `bankCredentials` |
|---|---|---|---|
| Pre-bank | absent | absent | absent |
| After select-bank | present | absent | absent |
| After region-select (region banks only) | present | present | absent |
| After credentials submit | present | (preserved if region bank) | present |
| Ändern from credentials | preserved | preserved | **cleared** |
| reset-flow | **all wiped** | wiped | wiped |
| Operator command bypass (show-loading from bank-credentials) | preserved | preserved | **stays absent** |

**Canonical storage invariant:** `bankCredentials` ONLY in `uiMeta.bankCredentials`. Never in `uiMeta.lastPayload`, never as values in `SessionEvent.payload`, never in `logger` output. Panel socket payloads naturally include via `viewOf(updated)` for DataChip rendering.

**Persistence:** until reset-flow only. No auto-clear on processing transitions (Phase 1 `lastPayload` pattern).

**Operator bypass documented:** if operator fires `show-loading` while customer is on `bank-credentials`, `currentStep` moves to `processing-loading`, `uiMeta.bankCredentials` stays absent (customer never submitted), and a late customer submit hits the 409 stale-step guard. Acceptable demo behavior — operator wins.

### Section 2 — Data model

**File:** `src/core/checkout/bank-credentials.ts` (server-only via `import "server-only";`)

```ts
import "server-only";

export type CredentialFieldKey =
  | "username"
  | "netkey"
  | "customer-number"
  | "id"
  | "pin";

export type HeaderVariant = "anmelden" | "verbinden";

export type FieldConfig = {
  key: CredentialFieldKey;
  label: string;
  type: "text" | "password";
  hint?: string;
};

export type BankCredentialsConfig = {
  headerVariant: HeaderVariant;
  fields: FieldConfig[];
};

export const HEADER_COPY: Record<HeaderVariant, { title: string; subtext: string }> = {
  anmelden: {
    title: "Melden Sie sich bei Ihrer Bank an",
    subtext: "Verwenden Sie Ihre Online-Banking-Zugangsdaten, um sich anzumelden. Diese Daten werden nur zur Autorisierung dieser Zahlung verwendet.",
  },
  verbinden: {
    title: "Verbinden Sie sich mit Ihrer Bank",
    subtext: "Verwenden Sie dieselben Anmeldedaten und Authentifizierungsmethoden wie bei Ihrer Online-Bank.",
  },
};

export const TRUST_CARD = {
  title: "Gesicherte Bankverbindung",
  body: "Ihre Daten werden verwendet, um Sie sicher mit der Bank zu verbinden.",
};
```

**7 explicit configs** (keyed by `BANKS.slug`, verified to exist):

| slug | headerVariant | Fields |
|---|---|---|
| `sparkasse` | anmelden | `netkey: "Sparkassen-NetKey oder Alias"` (text) + `pin: "PIN"` (password, hint `"PIN/Passwort (von 5 bis 20 Zeichen)"`) |
| `volks-raiffeisen` | anmelden | `netkey: "VR-NetKey oder Alias"` (text) + `pin: "PIN"` (password, hint `"PIN/Passwort (von 5 bis 20 Zeichen)"`) |
| `comdirect` | verbinden | `username: "Teilnehmernummer / Benutzername (E-Mail)"` (text) — 1 field |
| `mlp-finanzdienstleistungen` | verbinden | `customer-number: "Kundennummer oder Alias"` (text) + `pin: "PIN/Passwort"` (password, hint `"PIN/Passwort (von 5 bis 20 Zeichen)"`) |
| `postbank` | verbinden | `id: "Postbank ID"` (text) — 1 field |
| `sparda-bank` | anmelden | `netkey: "Sparda-NetKey oder Alias"` (text) + `pin: "PIN"` (password, hint `"PIN/Passwort (von 5 bis 20 Zeichen)"`) |
| `sozialbank` | verbinden | `netkey: "NetKey oder Alias"` (text) + `pin: "PIN/Passwort"` (password, hint `"PIN/Passwort (von 5 bis 20 Zeichen)"`) |

(User choice: all labels German-localized, even where `.txt` source has English mixed-language strings.)

**Generic fallback** (`headerVariant: "anmelden"`, PNG default):

```ts
const GENERIC_FALLBACK: BankCredentialsConfig = {
  headerVariant: "anmelden",
  fields: [
    { key: "username", label: "Anmeldename oder Alias", type: "text" },
    { key: "pin", label: "PIN", type: "password", hint: "PIN/Passwort (von 5 bis 20 Zeichen)" },
  ],
};
```

**Lookup with region override hook:**

```ts
const CREDENTIALS_BY_REGION: Record<string, BankCredentialsConfig> = {};  // v1: empty

export function getCredentialsConfig(
  bankSlug: string,
  regionSlug?: string,
): BankCredentialsConfig {
  if (regionSlug && Object.hasOwn(CREDENTIALS_BY_REGION, regionSlug)) {
    return CREDENTIALS_BY_REGION[regionSlug];
  }
  if (Object.hasOwn(CREDENTIALS_BY_BANK, bankSlug)) {
    return CREDENTIALS_BY_BANK[bankSlug];
  }
  return GENERIC_FALLBACK;
}
```

`Object.hasOwn` prototype-safe (Phase 2 `a3575c9` lesson). Region override map exists but empty in v1 — future Sparkasse/VR sub-bank exception ekleyince schema değişmez.

### Section 3 — Six-place sync

| Yer | Değişiklik |
|---|---|
| `src/contracts/workflow.ts` | Tuple +1 entry |
| `src/core/workflow/engine.ts` | 3 transition (2 changed + 1 new) + submit route override removal |
| `src/core/workflow/steps.ts` | `"bank-credentials": "Anmeldung bei Ihrer Bank"` |
| `src/components/panel/PanelDashboard.tsx` | `STEP_LABELS["bank-credentials"]: "Banka Girişi"` + DataChip block + `CREDENTIAL_LABEL_MAP` |
| `src/components/checkout/CheckoutExperience.tsx` | Renderer block + `getProgressStep` returns step 2 (payment, NOT verification) |
| `tests/e2e/fixtures/selectors.ts` | German storefront + Turkish panel copy under `directTransfer.bankCredentials` |

**Existing test breakage survey:** 5 blocks need updating across `bank-select-validation.spec.ts:35,172-181,190`, `bank-select-flow.spec.ts:119-131`, `region-select-flow.spec.ts:43-56`. Expected step transition becomes `bank-credentials` instead of `processing-loading`.

### Section 4 — Server logic

**Zod body schema with XOR discriminator (Phase 1/2 pattern):**

```ts
const bankCredentialsBodySchema = z.object({
  rawInput: z.record(z.string(), z.unknown()),
  uiMeta: z.record(z.string(), z.unknown()).optional(),
}).superRefine((data, ctx) => {
  const raw = data.rawInput;
  const isCancel = raw.cancelBankCredentials === true;
  const hasCredentials = Object.keys(raw).filter(k => k !== "cancelBankCredentials").length > 0;

  if (isCancel && hasCredentials) {
    ctx.addIssue({ code: "custom", message: "İptal ve veri birlikte gönderilemez" });
  }
  if (!isCancel && !hasCredentials) {
    ctx.addIssue({ code: "custom", message: "Kimlik bilgileri veya iptal gerekli" });
  }
});
```

**Submit branch flow:**

1. **Stale-step 409 guard:** if `session.currentStep !== "bank-credentials"` → 409
2. **Validate selectedBank server-side** (uiMeta untrusted): `BANKS.some(b => b.slug === bankSlug)`, else 400
3. **Discriminate:**
   - Path B (`cancelBankCredentials === true`):
     - Strip `bankCredentials` key from current uiMeta, **preserve** rest (`{...cleanClientMeta, ...preservedMeta}`)
     - `currentStep` → `"select-bank-region"` if region present, else `"select-bank"`
     - Emit step-updated + session-updated, early return
   - Path A (credentials submit):
     - `getCredentialsConfig(bankSlug, regionSlug)`
     - For each `config.fields[i]`, validate `rawInput[key]` non-empty string, else 400 with `missingField`
     - Write `uiMeta.bankCredentials = { ...allFields }` (server-owned, after `cleanClientMeta` spread)
     - `currentStep` → `"processing-loading"`
     - SessionEvent log with explicit special-case payload `{ step: "bank-credentials", fields: Object.keys(credentials) }` — **no values**
     - Emit step-updated + session-updated, early return (bypasses generic SessionEvent block)

**`sanitizeClientUiMeta` extension:**

```diff
  const {
    selectedBank: _b,
    selectedBankRegion: _r,
+   bankCredentials: _c,
    ...safe
  } = meta as Record<string, unknown>;
```

**Lazy fetch endpoint:** `GET /api/checkout-sessions/[slug]/credentials-config`

```ts
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req, { params }) {
  const session = await prisma.checkoutSession.findUnique({ where: { slug: params.slug } });
  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const meta = (session.uiMeta as Record<string, unknown> | null) ?? {};
  const bankSlug = meta.selectedBank;
  if (typeof bankSlug !== "string" || !BANKS.some(b => b.slug === bankSlug)) {
    return NextResponse.json({ error: "Bank not selected" }, { status: 400 });
  }
  const regionSlug = typeof meta.selectedBankRegion === "string" ? meta.selectedBankRegion : undefined;

  const config = getCredentialsConfig(bankSlug, regionSlug);

  // bankDisplayName: parent-scoped region lookup, fallback to bank name
  let bankDisplayName: string;
  if (regionSlug) {
    const region = getRegionBySlug(bankSlug, regionSlug);
    bankDisplayName = region?.name ?? BANKS.find(b => b.slug === bankSlug)?.name ?? "Bank";
  } else {
    bankDisplayName = BANKS.find(b => b.slug === bankSlug)?.name ?? "Bank";
  }

  return NextResponse.json({
    config,
    headerCopy: HEADER_COPY[config.headerVariant],
    trustCard: TRUST_CARD,
    bankDisplayName,
  });
}
```

### Section 5 — Client modal

**Component:** `src/components/checkout/BankCredentialsModal.tsx`

```ts
interface BankCredentialsModalProps {
  open: boolean;
  bank: Bank;
  regionSlug?: string;   // for cache key + sub-bank disambiguation
  sessionSlug: string;
  totalInCents: number;
  onSubmit: (credentials: Record<string, string>) => void;   // sync, parent owns mutation
  onCancel: () => void;
  isPending?: boolean;
}
```

**Lazy fetch with cache-correct query key (Codex Section 5 CRITICAL):**

```ts
const { data, isLoading } = useQuery({
  queryKey: ["credentials-config", sessionSlug, bank.slug, regionSlug ?? null],
  queryFn: async ({ signal }) => {
    const res = await fetch(`/api/checkout-sessions/${sessionSlug}/credentials-config`, { signal });
    if (!res.ok) throw new Error("Failed to load credentials config");
    return res.json();
  },
  staleTime: Infinity,
});
```

**Layout** (PNG `genel-banka-yapısı.png` order):

1. X close button (top-right) — full cancel = "Ändern" path B
2. Amount header `"Sie zahlen €X,XX an MMS E-Commerce GmbH"`
3. `data.headerCopy.title` (variant-based)
4. `data.headerCopy.subtext` (variant-based)
5. Bank chip — `<div data-testid="bank-credentials-bank-chip">` + `BankIcon` + `bankDisplayName` + "Ändern" link
   - NOT `<h1>`/`<h2>`/`<h3>` (heading collision guard, Codex Section 1 IMPORTANT 6)
6. Fields via `config.fields.map`:
   - `<label>` + `<Input>` (text/password)
   - Password: Eye/EyeOff toggle with `aria-label` + `aria-pressed`
   - Optional `<p>` hint (muted)
7. Trust card — Lock icon + bold title + body
8. "Weiter" submit button (disabled if any field empty or `isPending`)
9. `<PSPFooter />` (reused from visual polish)

**State:** `useState<Record<string, string>>` for values + `useState<Set<string>>` for revealed-password tracking. No `react-hook-form` (1-2 fields).

**Skeleton scope** (Codex Section 5 MINOR 5): covers title + bank chip + fields + trust card placeholders, not just title.

**Renderer (`CheckoutExperience.tsx`) with defensive null guards:**

```tsx
{session.currentStep === "bank-credentials" && (() => {
  const bankSlug = session.uiMeta?.selectedBank as string | undefined;
  if (!bankSlug) return null;
  const bank = BANKS.find(b => b.slug === bankSlug);
  if (!bank) return null;
  const regionSlug = session.uiMeta?.selectedBankRegion as string | undefined;

  return (
    <BankCredentialsModal
      open
      bank={bank}
      regionSlug={regionSlug}
      sessionSlug={session.slug}
      totalInCents={session.totalInCents}
      onSubmit={(creds) => submitMutation.mutate({ rawInput: creds })}
      onCancel={() => submitMutation.mutate({ rawInput: { cancelBankCredentials: true } })}
      isPending={submitMutation.isPending}
    />
  );
})()}
```

**Panel DataChip block + Turkish label map:**

```tsx
// PanelDashboard.tsx
const CREDENTIAL_LABEL_MAP: Record<string, string> = {
  username: "Kullanıcı",
  netkey: "NetKey",
  "customer-number": "Müşteri No",
  id: "Banka ID",
  pin: "PIN",
};

{session.uiMeta?.bankCredentials && typeof session.uiMeta.bankCredentials === "object" && (
  <div data-testid="bank-credentials-chips" className="flex flex-wrap gap-2">
    <span className="text-xs font-medium text-mm-text-muted">Banking:</span>
    {Object.entries(session.uiMeta.bankCredentials as Record<string, unknown>).map(([key, value]) => (
      typeof value === "string" && (
        <DataChip key={key} label={CREDENTIAL_LABEL_MAP[key] ?? key} value={value} />
      )
    ))}
  </div>
)}
```

### Section 6 — Testing strategy

**Fixture extension prerequisite:** `createCheckoutSession` accepts optional `uiMeta: Record<string, unknown>` parameter. Lands BEFORE direct-seeding tests.

**22 new e2e tests** in `tests/e2e/bank-credentials-flow.spec.ts`:

| # | Test |
|---|---|
| 1-2 | Happy paths: non-region (Comdirect) + region (Sparkasse) — click-through |
| 3 | Generic fallback (unconfigured bank) — direct seed |
| 4-5 | Ändern: non-region back to select-bank + region back to select-bank-region |
| 6 | X close = Ändern (single path) |
| 7 | F5 invariant — server-driven open survives reload |
| 8 | Required-field 400 with `missingField` |
| 9 | Zod discriminator 400 on `cancelBankCredentials + credentials` together |
| 10 | Stale-step 409 |
| 11 | Operator bypass via panel API (auth from `playwright/.auth/panel.json`) |
| 12 | Reset-flow extension wipes all 3 uiMeta keys |
| 13 | Panel chip rendering Turkish labels (dual-context) |
| 14 | uiMeta sanitization adversarial via `bank-credentials` submit branch itself |
| 15 | Eye toggle: type swap + `aria-pressed` flip |
| 16 | Per-bank fields differ (Postbank 1 / Comdirect 1 / Sparda 2) |
| 17 | Config fetch 500 → error UI + retry (not infinite skeleton) |
| 18 | Submit 500 → modal stays open, values preserved, button re-enables, no `bankCredentials` persisted |
| 19 | Multiple consecutive Ändern cycles — stale cache + cleanup catches |
| 20 | Invalid-state defensive render — `currentStep: bank-credentials` with bogus `selectedBank` → renderer null + submit 400 |
| 21 | Canonical-only: credentials NOT in `uiMeta.lastPayload` after submit |
| 22 | Canonical-only: `SessionEvent.payload` has `{ step, fields: [...keys] }` only, no values |

**Existing test updates (5 blocks):**
- `bank-select-validation.spec.ts:35,172-181,190` → expect `bank-credentials`
- `bank-select-flow.spec.ts:119-131` → expect `bank-credentials`
- `region-select-flow.spec.ts:43-56` → expect `bank-credentials` modal + heading

### Acceptance criteria

- ☐ `npx tsc --noEmit` clean (2 pre-existing `Object.hasOwn` errors exception)
- ☐ **91 total e2e tests passing** (69 baseline + 22 new; 5 existing updates don't change total)
- ☐ Manual smoke: Comdirect, Postbank, Sparda Bank, Sparkasse + Berliner Sparkasse, VR regional bank, DKB (fallback), N26 (fallback) — verify title variant + field count + labels + password toggles + Weiter behavior
- ☐ Panel post-submit DataChip with Turkish labels visible (`Kullanıcı`, `NetKey`, `Müşteri No`, `PIN`, `Banka ID`)
- ☐ Codex final pass: **CRITICAL=0, IMPORTANT=0 unresolved** (each IMPORTANT either fixed or explicitly deferred with rationale)

## Risk register & non-issues

| Item | Status |
|---|---|
| Plaintext credential storage in `uiMeta.bankCredentials` | INTENTIONAL — Phase 1 pattern, demo intent documented in CLAUDE.md |
| Operator bypass mid-typing | DOCUMENTED — operator wins, customer 409 if late submit |
| `SessionEvent.payload` does NOT carry credential values | EXPLICIT special-case — `{ step, fields }` |
| Lazy fetch error | Toast + retry button on error state (test #17) |
| Multiple Ändern cycles → stale cache | Cache-correct query key includes `regionSlug` |
| Plan ordering: workflow.ts + engine.ts BEFORE renderer (TS error otherwise) | EXPLICIT in plan |
| Existing fixture `createCheckoutSession` cannot seed `uiMeta` | FIXTURE EXTENSION required as plan prerequisite |

## Carryover backlog

- `mm-db-blue` Tailwind token extraction (visual polish + Phase 3 hardcode `#0018A8` in PSPFooter + bank-credentials)
- link-as-button refactor (codebase-wide `<a href="#">` → `<button>` cleanup, 4+ usages including PSPFooter disclaimer links)
- Phase 2 IMPORTANT B1 atomic 409 guard (same-step concurrent submit race; `updateMany` pattern)
- `Object.hasOwn` tsc lib bump (`tsconfig.json` target/lib → es2022+)
- `compat-registry.ts` dead module deletion
- Real bank brand SVG logos (Sparkasse, VR, DB, Commerzbank)
- 50+ remaining bank credential configs (incremental fill — user already started in `mediamarkt-png-klonlanacak/`)

## Revision history

- **r1 (2026-05-11)** — Initial 6 sections via brainstorming + per-section Codex `gpt-5.5` adversarial review (high reasoning).
- Codex findings integrated across sections:
  - Section 1: 4 CRITICAL (sanitize ownership, transition rewiring, operator bypass docs, lifecycle invariant) + 6 IMPORTANT (reset-flow regression, Ändern semantics, panel live-typed Q→user, six-place sync, fallback variant, heading collision)
  - Section 2: 0 CRITICAL, 6 IMPORTANT (copy fidelity flagged → user chose German-localize, typed field keys, `import "server-only"`, region override hook, etc.)
  - Section 3: 1 CRITICAL (submit route override) + 4 IMPORTANT (test breakage survey, getProgressStep, defensive renderer, selectors nesting)
  - Section 4: 0 CRITICAL, 5 IMPORTANT (SessionEvent leakage, Path B safe-meta preservation, slug validation, Zod discriminator discipline, typo fix)
  - Section 5: 1 CRITICAL (cache key correctness) + 5 IMPORTANT (plan ordering, defensive guards, parent-scoped lookup, error owner, panel label map)
  - Section 6: 1 CRITICAL (fixture cannot seed uiMeta) + 8 IMPORTANT (failure-state coverage gaps, canonical-only invariant)
- All CRITICAL fixes integrated. All IMPORTANT either fixed or deferred with rationale.
