# Phase 5 — Admin Editing Efficiency Design

**Date:** 2026-05-24
**Surface:** `/panel/products` (Turkish operator console)
**Status:** Approved (Approach A), ready for implementation plan

---

## Goal

Make the panel product admin faster to operate by:

1. **Bulk row operations** — multi-select rows, then bulk activate / deactivate / hard-delete, atomic server-side.
2. **Side drawer edit** — replace the centered modal with a right-side drawer that keeps the table visible during edit.
3. **Inline status toggle** — the `Aktif` / `Pasif` status cell becomes a one-click toggle with optimistic update.

The table itself (columns, ordering, data) is otherwise unchanged.

## Out of scope (explicitly deferred)

- Sort / filter / search on columns
- Pagination / virtualization (current "load all" stays; bulk request capped at 500 ids)
- Category CRUD UI
- Bulk **category reassign** (user dropped this; only activate/deactivate/hard-delete)
- Image preview improvements (large preview-on-hover, lazy load)
- Inline edit of price/badge/name (only `isActive` is inline; everything else via drawer)
- Audit-log generalization (`PanelCommandLog` is session-keyed; bulk ops do **not** write audit rows for now)

## Locked decisions (from brainstorming)

| Dimension | Decision |
|---|---|
| Bulk actions | activate, deactivate, hard-delete (no category reassign) |
| Failure handling | **All-or-nothing** via `prisma.$transaction` |
| Endpoint shape | **Approach A** — one generic `POST /api/panel/products/bulk` discriminated by `action` |
| Edit pattern | **Side drawer** (replaces modal; modal file deleted) |
| Hard-delete confirm | `window.confirm` + count + ≤5 product names preview |
| Inline status toggle | Yes — status cell becomes clickable toggle, optimistic update |
| Reversible bulk ops | activate / deactivate fire with **no confirm** (just toast) |

---

## Server

### New endpoint: `POST /api/panel/products/bulk`

- File: `src/app/api/panel/products/bulk/route.ts`
- Auth: covered by `middleware.ts` (`/api/panel/:path*`); no inline cookie check needed.
- `runtime = "nodejs"`, `dynamic = "force-dynamic"` (touches Prisma).

**Request body** (new Zod schema in `src/core/catalog/product-admin-validation.ts`):

```ts
const idArraySchema = z.array(z.coerce.number().int().positive()).min(1).max(500);

const bulkProductBodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("activate"), ids: idArraySchema }),
  z.object({ action: z.literal("deactivate"), ids: idArraySchema }),
  z.object({ action: z.literal("hard-delete"), ids: idArraySchema }),
]);
```

- `.min(1)` — empty selection is a 400, not a no-op.
- `.max(500)` — DoS guard; far above the realistic catalog size.

**Handler flow:**

1. Parse body → on failure return `400 { error: "Geçersiz toplu işlem verisi" }` (Turkish, panel surface).
2. Dispatch to one service helper inside a transaction.
3. Return `200 { action, affected: <count> }`.
4. On thrown error → `logger.error(...)` + `500 { error: "Toplu işlem başarısız" }`.

### New service helpers (`src/core/catalog/product-admin-service.ts`)

```ts
export async function bulkSetActive(ids: number[], isActive: boolean): Promise<number>;
export async function bulkHardDelete(ids: number[]): Promise<number>;
```

- `bulkSetActive` → `prisma.$transaction([prisma.product.updateMany({ where: { id: { in: ids } }, data: { isActive } })])` returning `count`.
- `bulkHardDelete` → `prisma.$transaction([prisma.product.deleteMany({ where: { id: { in: ids } } })])` returning `count`.
- Both wrapped in a transaction so any DB error rolls back the whole batch (all-or-nothing requirement).
- **FK safety confirmed:** nothing FK-references `Product` (`CheckoutSession.cartSnapshot` is JSON, not a relation). `Product.category` is an outgoing relation. So `deleteMany` on products is unconstrained — no cascade surprises.

### Inline toggle — reuse existing endpoint

`PATCH /api/panel/products/[id]` already accepts `{ isActive: boolean }` via the current update schema. No new endpoint needed for the single-row inline toggle.

---

## Client

### Client API helper (`src/storefront/api.ts`)

```ts
export type BulkProductAction = "activate" | "deactivate" | "hard-delete";

export async function bulkPanelProducts(
  action: BulkProductAction,
  ids: number[],
): Promise<{ action: BulkProductAction; affected: number }>;
```

POSTs to `/api/panel/products/bulk`, throws `Error(message)` on non-2xx (matches existing `fetchPanelProducts` / `updatePanelProduct` error convention).

### Modified: `ProductsPage.tsx`

**State changes:**

- Replace nothing about `modalProduct` semantics for drawer (still `null | "new" | product`), but rename usage to drive the drawer.
- Add `selectedIds: Set<number>` (component state, not URL, not persisted).

**Selection model:**

- Leftmost checkbox column per row: `testID panel-products-row-checkbox-{id}`.
- Header checkbox `testID panel-products-select-all`, 3-state:
  - unchecked when `selectedIds.size === 0`
  - indeterminate when `0 < selectedIds.size < products.length`
  - checked when all visible rows selected
- "Select all" selects all currently-loaded products (no pagination → all == all).
- Selection **persists across background React Query refetch** (Set keyed by stable `product.id`); rendering intersects `selectedIds` with the live `products` list, so externally-deleted rows drop out naturally.
- Selection **clears** after any successful bulk mutation.

**Bulk action bar** — see new `BulkActionBar` component. Renders only when `selectedIds.size > 0`.

**Inline status toggle:**

- `Aktif` / `Pasif` chip becomes a `<button>` (`testID panel-products-status-toggle-{id}`).
- Click → optimistic update via `queryClient.setQueryData(["panel-products"], ...)` flipping that row's `isActive`.
- Fires `updatePanelProduct(id, { isActive: !current })`.
- onError → revert optimistic patch + `toast.error`.
- onSuccess → `invalidateQueries(["panel-products"])` (background reconcile) + `toast.success`.

**Mutations added:**

- `bulkActivateMutation`, `bulkDeactivateMutation`, `bulkHardDeleteMutation` — each calls `bulkPanelProducts(...)`, on success invalidates `["panel-products"]`, clears `selectedIds`, toasts count; on error toasts `err.message`.

### New: `BulkActionBar.tsx`

- File: `src/components/panel/products/BulkActionBar.tsx`
- Props: `{ count: number; isPending: boolean; onActivate(): void; onDeactivate(): void; onHardDelete(): void }`
- Renders a sticky bar above the table when `count > 0`:
  - `"{count} seçili"`
  - Buttons: `Aktif et` (green), `Pasife al` (gray), `Kalıcı sil` (red).
  - testIDs: `panel-products-bulk-activate`, `panel-products-bulk-deactivate`, `panel-products-bulk-hard-delete`.
  - All buttons `disabled={isPending}`.
- Presentational only; ProductsPage owns confirm + mutation wiring.

### New: `ProductDrawer.tsx` (replaces `ProductFormModal.tsx`)

- File: `src/components/panel/products/ProductDrawer.tsx`
- Same form fields as the current modal (name, sku, description, imageUrl, priceEur, currency, badge, isActive, categoryId, galleryImagesRaw). **No field changes** — only the container chassis changes.
- Built on the Radix Dialog primitive already in deps (same primitive Phase 4 modals use), overriding the default centered transform to slide in from the right:
  - Width `w-[480px] max-w-full`; full-width under `sm`.
  - `data-[state=open]:slide-in-from-right` / close animation via `tailwindcss-animate`.
  - Backdrop click + Escape close (Radix default).
- Layout: vertical stack (not the modal's 2-col grid), form body scrolls, footer (`İptal` / `Kaydet`) sticky at the bottom.
- testIDs: `panel-products-drawer`, `panel-products-drawer-submit`, `panel-products-drawer-cancel`.
- Header: `"Yeni Ürün Ekle"` (create) or `"Ürünü Düzenle"` (edit).
- onError on save → keep drawer open + toast (current modal behavior preserved).

### Deleted

- `src/components/panel/products/ProductFormModal.tsx` — fully replaced by `ProductDrawer`. Only `ProductsPage.tsx` imports it (verified); update that import.

---

## Confirmation & toasts (all Turkish — panel surface)

| Action | Confirm | Success toast |
|---|---|---|
| Bulk activate | none | `"{n} ürün aktif edildi"` |
| Bulk deactivate | none | `"{n} ürün pasife alındı"` |
| Bulk hard-delete | `window.confirm` w/ count + ≤5 names + "Bu işlem GERİ ALINAMAZ." | `"{n} ürün kalıcı olarak silindi"` |
| Inline activate | none | `"Ürün aktif edildi"` |
| Inline deactivate | none | `"Ürün pasife alındı"` |

Bulk hard-delete confirm body:

```
{n} ürünü VERİTABANINDAN KALICI olarak silmek istediğinize emin misiniz?

- {name1}
- {name2}
- ... (+{rest} ürün daha)

Bu işlem GERİ ALINAMAZ.
```

(Show at most 5 names; append `"... (+X ürün daha)"` when selection exceeds 5.)

---

## Layer boundaries

- `src/app/api/panel/products/bulk/route.ts` — thin route; parses + delegates to service.
- `src/core/catalog/product-admin-validation.ts` — `bulkProductBodySchema`.
- `src/core/catalog/product-admin-service.ts` — `bulkSetActive`, `bulkHardDelete`.
- `src/storefront/api.ts` — `bulkPanelProducts` client helper.
- `src/components/panel/products/` — `BulkActionBar`, `ProductDrawer` (presentational), `ProductsPage` (orchestration).
- **No changes** to `src/contracts/`, workflow engine, or socket layer. No new shared types required.

---

## Testing (e2e, `chromium-panel` project)

New spec: `tests/e2e/panel-products-bulk-and-drawer.spec.ts`. Each test creates/cleans its own products via the panel API (matching existing cleanup convention). Target cases:

1. Header checkbox selects all rows; deselect clears.
2. Header checkbox renders indeterminate when only some rows selected.
3. Bulk activate flips selected rows to Aktif, clears selection, shows toast.
4. Bulk deactivate flips selected rows to Pasif, clears selection, shows toast.
5. Bulk hard-delete → confirm OK removes rows from the list (verify gone after refetch).
6. Bulk hard-delete → confirm Cancel leaves rows untouched.
7. Drawer opens via "Yeni Ürün Ekle", create persists + row appears.
8. Drawer opens via row Edit, update persists.
9. Inline status toggle flips isActive and survives page reload.
10. **Atomicity:** bulk request containing a nonexistent id — assert behavior is consistent (updateMany/deleteMany silently ignore missing ids, so the batch still succeeds for valid ids; verify final DB state via API count, confirming no partial corruption).

Existing panel-products specs (if any) must stay green after the modal→drawer migration (testID/selectors updated in `tests/e2e/fixtures/selectors.ts` if referenced there).

New testIDs to register:

```
panel-products-select-all
panel-products-row-checkbox-{id}
panel-products-bulk-activate
panel-products-bulk-deactivate
panel-products-bulk-hard-delete
panel-products-status-toggle-{id}
panel-products-drawer
panel-products-drawer-submit
panel-products-drawer-cancel
```

---

## Risks & mitigations

| Risk | Mitigation |
|---|---|
| Optimistic toggle double-click race | Recovers on next refetch; toggle disabled while its own mutation pending |
| Stale `selectedIds` after external delete | Render intersects Set with live list; cleared on bulk success anyway |
| Large batch | `.max(500)` Zod cap on `ids` |
| Drawer animation perf | Radix slide-in is CSS-only |
| `updateMany`/`deleteMany` ignore missing ids silently | Acceptable: not a partial-corruption risk since each op is set-based + transactional; test 10 documents the behavior |

---

## Acceptance criteria

- `POST /api/panel/products/bulk` exists, transaction-atomic, Zod-validated, middleware-auth'd.
- Selection model + `BulkActionBar` wired with the 3 bulk actions.
- Inline status toggle wired with optimistic update + revert-on-error.
- `ProductDrawer` replaces `ProductFormModal` (modal file deleted, import updated).
- 8+ new e2e tests green; existing panel tests still green.
- `npx tsc --noEmit` → 0 errors.
- All panel copy remains Turkish.
- Atomic commits per task, direct to `main`, `Co-Authored-By: Claude Opus 4.7 (1M context)`.

## Suggested commit decomposition

1. Server: bulk endpoint + Zod schema + service helpers.
2. Client API helper `bulkPanelProducts`.
3. `BulkActionBar` + selection model + bulk wiring in `ProductsPage`.
4. Inline status toggle (optimistic).
5. `ProductDrawer` + delete `ProductFormModal` + import swap.
6. e2e spec + selector/testID registration.
