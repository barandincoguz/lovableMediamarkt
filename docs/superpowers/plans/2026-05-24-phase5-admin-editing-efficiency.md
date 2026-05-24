# Phase 5 — Admin Editing Efficiency Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add bulk row operations (activate/deactivate/hard-delete), a side-drawer edit pattern, and an inline status toggle to the `/panel/products` admin surface.

**Architecture:** One generic transaction-atomic bulk endpoint (`POST /api/panel/products/bulk`) discriminated by `action`. Thin route → Zod parse → service helper inside `prisma.$transaction`. Client gets a `bulkPanelProducts` helper; `ProductsPage` gains a `Set<number>` selection model + `BulkActionBar`; the centered `ProductFormModal` is replaced by a right-side `ProductDrawer`; the status cell becomes an optimistic toggle.

**Tech Stack:** Next.js 14 App Router, Prisma (SQLite), Zod, TanStack Query, Radix Dialog (via shadcn/ui), Playwright e2e (`chromium-panel` project).

**Testing note:** This repo has **no component/unit test runner** — Playwright e2e is the only harness (`npm run test:e2e`). For the server task we write a genuine API-level e2e test first (TDD). For UI tasks we build the component, then add UI e2e coverage in Task 6 (build-then-verify), because the components must exist before Playwright can drive them. Every task ends with `npx tsc --noEmit` (0 errors) + a commit.

**Spec:** `docs/superpowers/specs/2026-05-24-phase5-admin-editing-efficiency-design.md`

**Pre-flight before every e2e run:** `lsof -ti:3000 | xargs -r kill -9` (leftover dev server pollution causes systemic 404s). Playwright's `webServer` boots its own dev server against `test.db`.

---

## File Structure

| File | Responsibility | Action |
|---|---|---|
| `src/core/catalog/product-admin-validation.ts` | `bulkProductBodySchema` + `parseBulkProductBody` | Modify |
| `src/core/catalog/product-admin-service.ts` | `bulkSetActive`, `bulkHardDelete` (transaction) | Modify |
| `src/app/api/panel/products/bulk/route.ts` | POST route: parse → service → JSON | Create |
| `src/storefront/api.ts` | `bulkPanelProducts` client helper | Modify |
| `src/components/panel/products/BulkActionBar.tsx` | Selection action bar (presentational) | Create |
| `src/components/panel/products/ProductDrawer.tsx` | Right-side edit/create drawer | Create |
| `src/components/panel/products/ProductFormModal.tsx` | Replaced by drawer | Delete |
| `src/components/panel/products/ProductsPage.tsx` | Selection state, bulk wiring, inline toggle, drawer host | Modify |
| `tests/e2e/fixtures/selectors.ts` | `PANEL_TR.products` testID/copy constants | Modify |
| `tests/e2e/panel-products-bulk-and-drawer.spec.ts` | e2e coverage | Create |

---

## Task 1: Bulk endpoint (server) — TDD via API e2e test

**Files:**
- Test: `tests/e2e/panel-products-bulk-and-drawer.spec.ts` (create — API portion only this task)
- Modify: `src/core/catalog/product-admin-validation.ts`
- Modify: `src/core/catalog/product-admin-service.ts`
- Create: `src/app/api/panel/products/bulk/route.ts`

- [ ] **Step 1: Write the failing API e2e test**

Create `tests/e2e/panel-products-bulk-and-drawer.spec.ts`. (Filename starts with `panel-` so the `chromium-panel` project picks it up with stored auth.) This task only adds the API-level `describe`; UI tests come in Task 6.

```ts
import { test, expect } from "@playwright/test";
import { testPrisma } from "./fixtures/prisma";

async function createProduct(request: any, overrides: Record<string, unknown> = {}) {
  const unique = Date.now() + Math.floor(Math.random() * 1e6);
  const res = await request.post("/api/panel/products", {
    data: {
      name: `Bulk Test ${unique}`,
      sku: `BULK-${unique}`,
      description: "bulk test product",
      imageUrl: "https://assets.mmsrg.com/test.jpg",
      priceEur: "9.99",
      categoryId: 1,
      isActive: true,
      ...overrides,
    },
  });
  expect(res.status()).toBe(201);
  return res.json();
}

test.describe("Panel products: bulk endpoint (API)", () => {
  test("activate sets isActive true for all ids, atomic", async ({ request }) => {
    const a = await createProduct(request, { isActive: false });
    const b = await createProduct(request, { isActive: false });
    try {
      const res = await request.post("/api/panel/products/bulk", {
        data: { action: "activate", ids: [a.id, b.id] },
      });
      expect(res.status()).toBe(200);
      expect(await res.json()).toMatchObject({ action: "activate", affected: 2 });

      const rows = await testPrisma.product.findMany({ where: { id: { in: [a.id, b.id] } } });
      expect(rows.every((r) => r.isActive)).toBe(true);
    } finally {
      await testPrisma.product.deleteMany({ where: { id: { in: [a.id, b.id] } } });
    }
  });

  test("deactivate sets isActive false for all ids", async ({ request }) => {
    const a = await createProduct(request, { isActive: true });
    try {
      const res = await request.post("/api/panel/products/bulk", {
        data: { action: "deactivate", ids: [a.id] },
      });
      expect(res.status()).toBe(200);
      const row = await testPrisma.product.findUnique({ where: { id: a.id } });
      expect(row?.isActive).toBe(false);
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("hard-delete removes all ids", async ({ request }) => {
    const a = await createProduct(request);
    const res = await request.post("/api/panel/products/bulk", {
      data: { action: "hard-delete", ids: [a.id] },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ action: "hard-delete", affected: 1 });
    const row = await testPrisma.product.findUnique({ where: { id: a.id } });
    expect(row).toBeNull();
  });

  test("empty ids array is rejected 400", async ({ request }) => {
    const res = await request.post("/api/panel/products/bulk", {
      data: { action: "activate", ids: [] },
    });
    expect(res.status()).toBe(400);
  });

  test("unknown action is rejected 400", async ({ request }) => {
    const res = await request.post("/api/panel/products/bulk", {
      data: { action: "frobnicate", ids: [1] },
    });
    expect(res.status()).toBe(400);
  });
});
```

- [ ] **Step 2: Run the test, verify it fails**

```bash
lsof -ti:3000 | xargs -r kill -9
npx playwright test tests/e2e/panel-products-bulk-and-drawer.spec.ts --project=chromium-panel
```

Expected: FAIL — `/api/panel/products/bulk` returns 404 (route does not exist yet).

- [ ] **Step 3: Add the Zod schema + parser**

In `src/core/catalog/product-admin-validation.ts`, add near the other schemas (after `productIdParamSchema`):

```ts
const bulkIdArraySchema = z.array(z.coerce.number().int().positive()).min(1).max(500);

const bulkProductBodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("activate"), ids: bulkIdArraySchema }),
  z.object({ action: z.literal("deactivate"), ids: bulkIdArraySchema }),
  z.object({ action: z.literal("hard-delete"), ids: bulkIdArraySchema }),
]);

export type BulkProductBody = z.infer<typeof bulkProductBodySchema>;

export function parseBulkProductBody(rawBody: unknown):
  | { success: true; data: BulkProductBody }
  | { success: false; error: z.ZodError } {
  return bulkProductBodySchema.safeParse(rawBody);
}
```

- [ ] **Step 4: Add the service helpers**

In `src/core/catalog/product-admin-service.ts`, append after `hardDeleteProduct`:

```ts
export async function bulkSetActive(ids: number[], isActive: boolean): Promise<number> {
  const [result] = await prisma.$transaction([
    prisma.product.updateMany({ where: { id: { in: ids } }, data: { isActive } }),
  ]);
  return result.count;
}

export async function bulkHardDelete(ids: number[]): Promise<number> {
  const [result] = await prisma.$transaction([
    prisma.product.deleteMany({ where: { id: { in: ids } } }),
  ]);
  return result.count;
}
```

(`prisma` is already imported at the top of this file — confirm; it is used by every other helper here.)

- [ ] **Step 5: Create the route**

Create `src/app/api/panel/products/bulk/route.ts`:

```ts
import { NextRequest, NextResponse } from "next/server";
import { bulkSetActive, bulkHardDelete } from "@/core/catalog/product-admin-service";
import { parseBulkProductBody } from "@/core/catalog/product-admin-validation";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rawBody = await req.json().catch(() => null);
  if (!rawBody) {
    return NextResponse.json({ error: "Geçersiz toplu işlem verisi" }, { status: 400 });
  }

  const parsed = parseBulkProductBody(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Geçersiz toplu işlem verisi", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { action, ids } = parsed.data;

  try {
    let affected: number;
    if (action === "activate") {
      affected = await bulkSetActive(ids, true);
    } else if (action === "deactivate") {
      affected = await bulkSetActive(ids, false);
    } else {
      affected = await bulkHardDelete(ids);
    }
    return NextResponse.json({ action, affected }, { status: 200 });
  } catch (err) {
    logger.error("panel.products.bulk.failed", { action, count: ids.length, err: String(err) });
    return NextResponse.json({ error: "Toplu işlem başarısız" }, { status: 500 });
  }
}
```

Confirm the logger import path: check `src/lib/logger.ts` exports `logger`. If it exports differently (e.g. named functions), match the existing usage in another route under `src/app/api/...` instead.

- [ ] **Step 6: Run the test, verify it passes**

```bash
lsof -ti:3000 | xargs -r kill -9
npx playwright test tests/e2e/panel-products-bulk-and-drawer.spec.ts --project=chromium-panel
npx tsc --noEmit
```

Expected: 5 API tests PASS, tsc 0 errors.

- [ ] **Step 7: Commit**

```bash
git add Mediamarkt-kampanya/src/core/catalog/product-admin-validation.ts \
        Mediamarkt-kampanya/src/core/catalog/product-admin-service.ts \
        Mediamarkt-kampanya/src/app/api/panel/products/bulk/route.ts \
        Mediamarkt-kampanya/tests/e2e/panel-products-bulk-and-drawer.spec.ts
git commit -m "$(cat <<'EOF'
feat(panel): transaction-atomic bulk product endpoint

POST /api/panel/products/bulk discriminated by action
(activate/deactivate/hard-delete), Zod-validated, all-or-nothing via
prisma.$transaction. API-level e2e coverage included.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 2: Client API helper

**Files:**
- Modify: `src/storefront/api.ts`

- [ ] **Step 1: Add the helper**

In `src/storefront/api.ts`, after `hardDeletePanelProduct`:

```ts
export type BulkProductAction = "activate" | "deactivate" | "hard-delete";

export async function bulkPanelProducts(action: BulkProductAction, ids: number[]) {
  const response = await fetch("/api/panel/products/bulk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ids }),
  });
  return handleResponse<{ action: BulkProductAction; affected: number }>(response);
}
```

(`handleResponse` is the existing shared helper used by every fn in this file — it throws `Error(message)` on non-2xx.)

- [ ] **Step 2: Verify types compile**

```bash
cd Mediamarkt-kampanya && npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add Mediamarkt-kampanya/src/storefront/api.ts
git commit -m "$(cat <<'EOF'
feat(panel): bulkPanelProducts client helper

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 3: Selection model + BulkActionBar wiring

**Files:**
- Create: `src/components/panel/products/BulkActionBar.tsx`
- Modify: `src/components/panel/products/ProductsPage.tsx`

- [ ] **Step 1: Create `BulkActionBar.tsx`**

Presentational. Matches the dark inline-style theme of `ProductsPage` (background `#1e293b`, brand red `#e30613`).

```tsx
"use client";

interface Props {
  count: number;
  isPending: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onHardDelete: () => void;
}

const btn = (bg: string, color: string): React.CSSProperties => ({
  background: bg,
  color,
  border: "none",
  borderRadius: 6,
  padding: "0.5rem 1rem",
  fontWeight: 600,
  fontSize: "0.8125rem",
  cursor: "pointer",
});

export function BulkActionBar({ count, isPending, onActivate, onDeactivate, onHardDelete }: Props) {
  if (count === 0) return null;
  return (
    <div
      data-testid="panel-products-bulk-bar"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        background: "#1e293b",
        border: "1px solid #334155",
        borderRadius: 8,
        padding: "0.625rem 1rem",
        marginBottom: "0.75rem",
      }}
    >
      <span style={{ color: "#e2e8f0", fontWeight: 600, fontSize: "0.875rem" }}>
        {count} seçili
      </span>
      <div style={{ marginLeft: "auto", display: "flex", gap: "0.5rem" }}>
        <button type="button" data-testid="panel-products-bulk-activate" disabled={isPending} onClick={onActivate} style={btn("#14532d", "#86efac")}>
          Aktif et
        </button>
        <button type="button" data-testid="panel-products-bulk-deactivate" disabled={isPending} onClick={onDeactivate} style={btn("#334155", "#cbd5e1")}>
          Pasife al
        </button>
        <button type="button" data-testid="panel-products-bulk-hard-delete" disabled={isPending} onClick={onHardDelete} style={btn("#7f1d1d", "#ff6b6b")}>
          Kalıcı sil
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Wire selection state into `ProductsPage.tsx`**

Add imports:

```tsx
import { bulkPanelProducts, type BulkProductAction } from "@/storefront/api";
import { BulkActionBar } from "./BulkActionBar";
```

Add state inside the component (near `modalProduct`):

```tsx
const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
```

Add a single bulk mutation that the bar's three buttons share:

```tsx
const bulkMutation = useMutation({
  mutationFn: ({ action, ids }: { action: BulkProductAction; ids: number[] }) =>
    bulkPanelProducts(action, ids),
  onSuccess: (res) => {
    queryClient.invalidateQueries({ queryKey: ["panel-products"] });
    setSelectedIds(new Set());
    const verb =
      res.action === "activate" ? "aktif edildi" :
      res.action === "deactivate" ? "pasife alındı" : "kalıcı olarak silindi";
    toast.success(`${res.affected} ürün ${verb}`);
  },
  onError: (err: Error) => toast.error(err.message),
});
```

Add selection helpers + bulk handlers (place above the `return`):

```tsx
const selectedArray = () => products.filter((p: any) => selectedIds.has(p.id));

const toggleRow = (id: number) =>
  setSelectedIds((prev) => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

const allSelected = products.length > 0 && products.every((p: any) => selectedIds.has(p.id));
const someSelected = selectedIds.size > 0 && !allSelected;

const toggleAll = () =>
  setSelectedIds(allSelected ? new Set() : new Set(products.map((p: any) => p.id)));

const handleBulkActivate = () =>
  bulkMutation.mutate({ action: "activate", ids: [...selectedIds] });

const handleBulkDeactivate = () =>
  bulkMutation.mutate({ action: "deactivate", ids: [...selectedIds] });

const handleBulkHardDelete = () => {
  const sel = selectedArray();
  const names = sel.slice(0, 5).map((p: any) => `- ${p.name}`).join("\n");
  const more = sel.length > 5 ? `\n- ... (+${sel.length - 5} ürün daha)` : "";
  const ok = window.confirm(
    `${sel.length} ürünü VERİTABANINDAN KALICI olarak silmek istediğinize emin misiniz?\n\n${names}${more}\n\nBu işlem GERİ ALINAMAZ.`,
  );
  if (ok) bulkMutation.mutate({ action: "hard-delete", ids: sel.map((p: any) => p.id) });
};
```

- [ ] **Step 3: Render the bar + checkboxes**

Place `<BulkActionBar .../>` directly above the table wrapper `<div>`:

```tsx
<BulkActionBar
  count={selectedIds.size}
  isPending={bulkMutation.isPending}
  onActivate={handleBulkActivate}
  onDeactivate={handleBulkDeactivate}
  onHardDelete={handleBulkHardDelete}
/>
```

Add a header checkbox cell as the first `<th>` in the `<thead>` row (before the mapped headers). The current header maps an array of strings — prepend the checkbox as a separate `<th>`:

```tsx
<th style={{ padding: "0.75rem 1rem", width: 40 }}>
  <input
    type="checkbox"
    data-testid="panel-products-select-all"
    checked={allSelected}
    ref={(el) => { if (el) el.indeterminate = someSelected; }}
    onChange={toggleAll}
    style={{ width: 16, height: 16, accentColor: "#e30613", cursor: "pointer" }}
  />
</th>
```

Add a matching first `<td>` in each row (before the image cell):

```tsx
<td style={{ padding: "0.75rem 1rem", width: 40 }}>
  <input
    type="checkbox"
    data-testid={`panel-products-row-checkbox-${p.id}`}
    checked={selectedIds.has(p.id)}
    onChange={() => toggleRow(p.id)}
    style={{ width: 16, height: 16, accentColor: "#e30613", cursor: "pointer" }}
  />
</td>
```

- [ ] **Step 4: Verify compile + manual smoke**

```bash
cd Mediamarkt-kampanya && npx tsc --noEmit
```

Expected: 0 errors. (UI e2e for this lands in Task 6.)

- [ ] **Step 5: Commit**

```bash
git add Mediamarkt-kampanya/src/components/panel/products/BulkActionBar.tsx \
        Mediamarkt-kampanya/src/components/panel/products/ProductsPage.tsx
git commit -m "$(cat <<'EOF'
feat(panel): row selection model + bulk action bar

Set<number> selection with 3-state select-all, BulkActionBar wired to
shared bulk mutation. Hard-delete shows window.confirm with ≤5 names.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 4: Inline status toggle (optimistic)

**Files:**
- Modify: `src/components/panel/products/ProductsPage.tsx`

- [ ] **Step 1: Add the optimistic toggle mutation**

In `ProductsPage`, add:

```tsx
const toggleActiveMutation = useMutation({
  mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
    updatePanelProduct(id, { isActive }),
  onMutate: async ({ id, isActive }) => {
    await queryClient.cancelQueries({ queryKey: ["panel-products"] });
    const prev = queryClient.getQueryData<any[]>(["panel-products"]);
    queryClient.setQueryData<any[]>(["panel-products"], (old) =>
      (old ?? []).map((p) => (p.id === id ? { ...p, isActive } : p)),
    );
    return { prev };
  },
  onError: (err: Error, _vars, ctx) => {
    if (ctx?.prev) queryClient.setQueryData(["panel-products"], ctx.prev);
    toast.error(err.message);
  },
  onSuccess: (_res, { isActive }) =>
    toast.success(isActive ? "Ürün aktif edildi" : "Ürün pasife alındı"),
  onSettled: () => queryClient.invalidateQueries({ queryKey: ["panel-products"] }),
});
```

- [ ] **Step 2: Make the status cell a toggle button**

Replace the current read-only status `<span>` in the row with a clickable button (keep the same chip styling, add `data-testid`):

```tsx
<td style={{ padding: "0.75rem 1rem" }}>
  <button
    type="button"
    data-testid={`panel-products-status-toggle-${p.id}`}
    disabled={toggleActiveMutation.isPending}
    onClick={() => toggleActiveMutation.mutate({ id: p.id, isActive: !p.isActive })}
    style={{
      fontSize: "0.75rem", padding: "2px 8px", borderRadius: 4, fontWeight: 600,
      background: p.isActive ? "#14532d" : "#450a0a",
      color: p.isActive ? "#86efac" : "#fca5a5",
      border: "none", cursor: "pointer",
    }}
  >
    {p.isActive ? "Aktif" : "Pasif"}
  </button>
</td>
```

- [ ] **Step 3: Verify compile**

```bash
cd Mediamarkt-kampanya && npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add Mediamarkt-kampanya/src/components/panel/products/ProductsPage.tsx
git commit -m "$(cat <<'EOF'
feat(panel): inline isActive toggle with optimistic update

Status cell becomes a one-click toggle; optimistic cache patch with
revert-on-error, reconcile on settle.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 5: ProductDrawer replaces ProductFormModal

**Files:**
- Create: `src/components/panel/products/ProductDrawer.tsx`
- Modify: `src/components/panel/products/ProductsPage.tsx`
- Delete: `src/components/panel/products/ProductFormModal.tsx`

- [ ] **Step 1: Create `ProductDrawer.tsx`**

Same fields/validation contract as `ProductFormModal` (copy the form body), but a right-side panel chassis. Use a fixed-position container + backdrop (matches the project's existing modal approach in `ProductFormModal`, just anchored right and full-height — no new dependency needed). Add Escape-to-close.

```tsx
"use client";

import { useState, useEffect, type FormEvent } from "react";
import { X } from "lucide-react";

interface Category { id: number; name: string; slug: string; }

interface ProductFormData {
  id?: number;
  name: string; sku: string; description: string; imageUrl: string;
  priceEur: string; currency: string; badge: string; isActive: boolean;
  categoryId: string; galleryImagesRaw: string;
}

interface Props {
  product?: Partial<ProductFormData> & { id?: number; priceInCents?: number };
  categories: Category[];
  isPending: boolean;
  onSubmit: (data: Record<string, unknown>) => void;
  onClose: () => void;
}

const empty: ProductFormData = {
  name: "", sku: "", description: "", imageUrl: "",
  priceEur: "", currency: "EUR", badge: "", isActive: true,
  categoryId: "", galleryImagesRaw: "",
};

const inputCls = "w-full bg-[#0f172a] border border-[#334155] rounded px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e30613]";
const labelCls = "block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1";

export function ProductDrawer({ product, categories, isPending, onSubmit, onClose }: Props) {
  const [form, setForm] = useState<ProductFormData>(() => {
    if (!product) return empty;
    return {
      ...empty,
      ...product,
      priceEur: product.priceInCents ? (product.priceInCents / 100).toFixed(2) : product.priceEur ?? "",
      categoryId: product.categoryId ? String(product.categoryId) : "",
      galleryImagesRaw: Array.isArray((product as any).galleryImages)
        ? (product as any).galleryImages.join(", ")
        : product.galleryImagesRaw ?? "",
      badge: product.badge ?? "",
    };
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (key: keyof ProductFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ ...form, categoryId: Number(form.categoryId), isActive: form.isActive });
  };

  const isEdit = !!product?.id;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70" onMouseDown={onClose}>
      <div
        data-testid="panel-products-drawer"
        className="bg-[#1e293b] border-l border-[#334155] w-[480px] max-w-full h-full overflow-y-auto shadow-2xl flex flex-col animate-in slide-in-from-right duration-200"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#334155] sticky top-0 bg-[#1e293b] z-10">
          <h2 className="text-base font-bold text-white">
            {isEdit ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}
          </h2>
          <button type="button" data-testid="panel-products-drawer-cancel" onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 flex-1">
          <div>
            <label className={labelCls}>Ürün Adı *</label>
            <input className={inputCls} value={form.name} onChange={set("name")} required placeholder="Samsung Galaxy S24" />
          </div>
          <div>
            <label className={labelCls}>SKU *</label>
            <input className={inputCls} value={form.sku} onChange={set("sku")} required placeholder="SAM-S24-256" />
          </div>
          <div>
            <label className={labelCls}>Açıklama *</label>
            <textarea className={inputCls} value={form.description} onChange={set("description")} required rows={3} placeholder="Ürün açıklaması..." />
          </div>
          <div>
            <label className={labelCls}>Görsel URL *</label>
            <input className={inputCls} value={form.imageUrl} onChange={set("imageUrl")} required placeholder="https://..." />
          </div>
          <div>
            <label className={labelCls}>Fiyat (EUR) *</label>
            <input className={inputCls} type="number" step="0.01" min="0" value={form.priceEur} onChange={set("priceEur")} required placeholder="299.99" />
          </div>
          <div>
            <label className={labelCls}>Kategori *</label>
            <select className={inputCls} value={form.categoryId} onChange={set("categoryId")} required>
              <option value="">Kategori seç...</option>
              {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Para Birimi</label>
            <input className={inputCls} value={form.currency} onChange={set("currency")} placeholder="EUR" />
          </div>
          <div>
            <label className={labelCls}>Rozet (opsiyonel)</label>
            <input className={inputCls} value={form.badge} onChange={set("badge")} placeholder="Yeni, İndirim..." />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={set("isActive")} className="w-4 h-4 accent-[#e30613]" />
            <span className="text-sm text-slate-300">Aktif (mağazada görünür)</span>
          </label>
          <div>
            <label className={labelCls}>Galeri Görselleri (virgülle ayrılmış URL'ler)</label>
            <input className={inputCls} value={form.galleryImagesRaw} onChange={set("galleryImagesRaw")} placeholder="https://img1.jpg, https://img2.jpg" />
          </div>
        </form>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#334155] sticky bottom-0 bg-[#1e293b]">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded border border-[#334155] text-slate-300 hover:bg-[#334155] transition-colors">
            İptal
          </button>
          <button
            type="submit"
            data-testid="panel-products-drawer-submit"
            onClick={handleSubmit}
            disabled={isPending}
            className="px-5 py-2 text-sm rounded bg-[#e30613] text-white font-semibold hover:bg-[#c0000f] disabled:opacity-50 transition-colors"
          >
            {isPending ? "Kaydediliyor..." : isEdit ? "Güncelle" : "Oluştur"}
          </button>
        </div>
      </div>
    </div>
  );
}
```

(Note: the submit button is outside the `<form>` so it carries an explicit `onClick={handleSubmit}` in addition to remaining keyboard-submittable inside the form via Enter. The `animate-in slide-in-from-right` classes come from `tailwindcss-animate`, already a project dependency.)

- [ ] **Step 2: Swap the import + usage in `ProductsPage.tsx`**

Change:

```tsx
import { ProductFormModal } from "./ProductFormModal";
```
to:
```tsx
import { ProductDrawer } from "./ProductDrawer";
```

And the render block:

```tsx
{modalProduct !== null && (
  <ProductDrawer
    product={modalProduct === "new" ? undefined : modalProduct}
    categories={categories}
    isPending={isMutating}
    onSubmit={handleSubmit}
    onClose={() => setModalProduct(null)}
  />
)}
```

- [ ] **Step 3: Delete the modal**

```bash
git rm Mediamarkt-kampanya/src/components/panel/products/ProductFormModal.tsx
```

Confirm no other importers:

```bash
cd Mediamarkt-kampanya && grep -rn "ProductFormModal" src tests
```

Expected: no matches.

- [ ] **Step 4: Verify compile**

```bash
cd Mediamarkt-kampanya && npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 5: Commit**

```bash
git add Mediamarkt-kampanya/src/components/panel/products/ProductDrawer.tsx \
        Mediamarkt-kampanya/src/components/panel/products/ProductsPage.tsx
git commit -m "$(cat <<'EOF'
feat(panel): side-drawer product edit replacing centered modal

ProductDrawer slides from right, keeps table visible; same field
contract as deleted ProductFormModal. Escape + backdrop close.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 6: UI e2e coverage + selectors

**Files:**
- Modify: `tests/e2e/fixtures/selectors.ts`
- Modify: `tests/e2e/panel-products-bulk-and-drawer.spec.ts` (add UI describe blocks)

- [ ] **Step 1: Add product testIDs/copy to selectors**

In `tests/e2e/fixtures/selectors.ts`, inside the `PANEL_TR` object add:

```ts
  products: {
    pageHeading: "Ürün Yönetimi",
    newButton: "Yeni Ürün Ekle",
    selectAll: "panel-products-select-all",
    bulkBar: "panel-products-bulk-bar",
    bulkActivate: "panel-products-bulk-activate",
    bulkDeactivate: "panel-products-bulk-deactivate",
    bulkHardDelete: "panel-products-bulk-hard-delete",
    rowCheckbox: (id: number) => `panel-products-row-checkbox-${id}`,
    statusToggle: (id: number) => `panel-products-status-toggle-${id}`,
    drawer: "panel-products-drawer",
    drawerSubmit: "panel-products-drawer-submit",
    drawerCancel: "panel-products-drawer-cancel",
  },
```

- [ ] **Step 2: Add the UI test describe block**

Append to `tests/e2e/panel-products-bulk-and-drawer.spec.ts`. Reuse the `createProduct` helper already defined at the top of the file. The `chromium-panel` project already injects panel auth (`playwright/.auth/panel.json`), so `page.goto("/panel/products")` is authorized.

```ts
import { PANEL_TR } from "./fixtures/selectors";

test.describe("Panel products: bulk + drawer (UI)", () => {
  test("select-all checkbox toggles every row", async ({ page, request }) => {
    const a = await createProduct(request);
    const b = await createProduct(request);
    try {
      await page.goto("/panel/products");
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).waitFor();
      await page.getByTestId(PANEL_TR.products.selectAll).check();
      await expect(page.getByTestId(PANEL_TR.products.rowCheckbox(a.id))).toBeChecked();
      await expect(page.getByTestId(PANEL_TR.products.rowCheckbox(b.id))).toBeChecked();
      await expect(page.getByTestId(PANEL_TR.products.bulkBar)).toBeVisible();
    } finally {
      await testPrisma.product.deleteMany({ where: { id: { in: [a.id, b.id] } } });
    }
  });

  test("bulk deactivate flips rows to Pasif and clears selection", async ({ page, request }) => {
    const a = await createProduct(request, { isActive: true });
    try {
      await page.goto("/panel/products");
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).check();
      await page.getByTestId(PANEL_TR.products.bulkDeactivate).click();
      await expect(page.getByTestId(PANEL_TR.products.bulkBar)).toBeHidden();
      const row = await testPrisma.product.findUnique({ where: { id: a.id } });
      expect(row?.isActive).toBe(false);
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("bulk hard-delete confirm OK removes rows", async ({ page, request }) => {
    const a = await createProduct(request);
    page.on("dialog", (d) => d.accept());
    await page.goto("/panel/products");
    await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).check();
    await page.getByTestId(PANEL_TR.products.bulkHardDelete).click();
    await expect(page.getByTestId(PANEL_TR.products.rowCheckbox(a.id))).toBeHidden();
    const row = await testPrisma.product.findUnique({ where: { id: a.id } });
    expect(row).toBeNull();
  });

  test("bulk hard-delete confirm Cancel keeps rows", async ({ page, request }) => {
    const a = await createProduct(request);
    page.on("dialog", (d) => d.dismiss());
    try {
      await page.goto("/panel/products");
      await page.getByTestId(PANEL_TR.products.rowCheckbox(a.id)).check();
      await page.getByTestId(PANEL_TR.products.bulkHardDelete).click();
      await expect(page.getByTestId(PANEL_TR.products.rowCheckbox(a.id))).toBeVisible();
      const row = await testPrisma.product.findUnique({ where: { id: a.id } });
      expect(row).not.toBeNull();
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("inline status toggle flips and persists across reload", async ({ page, request }) => {
    const a = await createProduct(request, { isActive: true });
    try {
      await page.goto("/panel/products");
      const toggle = page.getByTestId(PANEL_TR.products.statusToggle(a.id));
      await expect(toggle).toHaveText("Aktif");
      await toggle.click();
      await expect(toggle).toHaveText("Pasif");
      await page.reload();
      await expect(page.getByTestId(PANEL_TR.products.statusToggle(a.id))).toHaveText("Pasif");
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });

  test("drawer create adds a product", async ({ page }) => {
    const unique = Date.now();
    const name = `Drawer Create ${unique}`;
    await page.goto("/panel/products");
    await page.getByRole("button", { name: PANEL_TR.products.newButton }).click();
    const drawer = page.getByTestId(PANEL_TR.products.drawer);
    await expect(drawer).toBeVisible();
    await drawer.getByPlaceholder("Samsung Galaxy S24").fill(name);
    await drawer.getByPlaceholder("SAM-S24-256").fill(`DRW-${unique}`);
    await drawer.getByPlaceholder("Ürün açıklaması...").fill("drawer created");
    await drawer.getByPlaceholder("https://...").fill("https://assets.mmsrg.com/x.jpg");
    await drawer.getByPlaceholder("299.99").fill("19.99");
    await drawer.getByRole("combobox").selectOption({ index: 1 });
    await page.getByTestId(PANEL_TR.products.drawerSubmit).click();
    await expect(page.getByText(name)).toBeVisible();
    try {
      await page.getByText(name).waitFor();
    } finally {
      await testPrisma.product.deleteMany({ where: { sku: `DRW-${unique}` } });
    }
  });

  test("drawer edit updates a product", async ({ page, request }) => {
    const a = await createProduct(request);
    const newName = `${a.name} EDITED`;
    try {
      await page.goto("/panel/products");
      await page.getByRole("row", { name: new RegExp(a.sku) }).getByTitle("Düzenle").click();
      const drawer = page.getByTestId(PANEL_TR.products.drawer);
      await expect(drawer).toBeVisible();
      const nameInput = drawer.getByPlaceholder("Samsung Galaxy S24");
      await nameInput.fill(newName);
      await page.getByTestId(PANEL_TR.products.drawerSubmit).click();
      await expect(page.getByText(newName)).toBeVisible();
    } finally {
      await testPrisma.product.deleteMany({ where: { id: a.id } });
    }
  });
});
```

If the edit-button selector (`getByTitle("Düzenle")` scoped by row) proves brittle, add a `data-testid={`panel-products-edit-${p.id}`}` to the edit button in `ProductsPage.tsx` and target that instead — adjust both files together.

- [ ] **Step 3: Run the full new spec**

```bash
lsof -ti:3000 | xargs -r kill -9
npx playwright test tests/e2e/panel-products-bulk-and-drawer.spec.ts --project=chromium-panel
```

Expected: all API tests (Task 1) + all UI tests PASS.

- [ ] **Step 4: Run the full e2e suite (no regressions)**

```bash
lsof -ti:3000 | xargs -r kill -9
npm run test:e2e
npx tsc --noEmit
```

Expected: full suite green, tsc 0 errors.

- [ ] **Step 5: Commit**

```bash
git add Mediamarkt-kampanya/tests/e2e/fixtures/selectors.ts \
        Mediamarkt-kampanya/tests/e2e/panel-products-bulk-and-drawer.spec.ts
git commit -m "$(cat <<'EOF'
test(e2e): panel products bulk + drawer + inline toggle coverage

UI describes for select-all, bulk deactivate/hard-delete (confirm
accept+dismiss), inline status toggle persistence, drawer create+edit.
Product testIDs registered in PANEL_TR.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Self-Review

**1. Spec coverage:**
- Bulk endpoint (Approach A, transaction-atomic) → Task 1 ✅
- Client helper → Task 2 ✅
- Selection model + BulkActionBar (activate/deactivate/hard-delete) → Task 3 ✅
- window.confirm w/ ≤5 names → Task 3 Step 2 ✅
- Inline isActive toggle (optimistic) → Task 4 ✅
- ProductDrawer replaces modal, modal deleted → Task 5 ✅
- e2e (8 UI cases) + testID registration → Task 6 ✅
- Reversible bulk ops no-confirm → Task 3 handlers ✅
- Turkish copy → all toasts/labels Turkish ✅
- `.max(500)` cap → Task 1 Step 3 ✅
- No contracts/workflow changes → confirmed, none touched ✅

**2. Placeholder scan:** No TBD/TODO; every code step shows full code. Two conditional fallbacks (logger import path verify; edit-button testid if brittle) are explicit instructions, not placeholders.

**3. Type consistency:** `BulkProductAction` defined in Task 2 (api.ts), imported in Task 3. `bulkSetActive`/`bulkHardDelete` defined Task 1, used Task 1 route. `parseBulkProductBody`/`BulkProductBody` defined + used Task 1. `selectedIds: Set<number>`, `toggleRow`, `toggleAll`, `bulkMutation` consistent across Task 3/4. `PANEL_TR.products.*` keys defined Task 6 Step 1 match usages in Step 2. ✅

## Acceptance

- `POST /api/panel/products/bulk` transaction-atomic, Zod-validated, middleware-auth'd
- Selection + 3 bulk actions + inline optimistic toggle wired
- Drawer replaces modal (file deleted, no dangling imports)
- New spec green (5 API + 8 UI) + full suite green + tsc 0
- All panel copy Turkish; atomic commits direct to main
