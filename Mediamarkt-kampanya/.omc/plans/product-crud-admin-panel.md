# Product CRUD Admin Panel - Implementation Plan

**Date:** 2026-04-19
**Complexity:** MEDIUM
**Scope:** 8 new files, 2 modified files

---

## RALPLAN-DR Summary

### Principles
1. **Follow existing patterns** - Mirror the session API route style (`runtime = "nodejs"`, `dynamic = "force-dynamic"`, direct Prisma), panel page guard pattern (`isPanelAuthorized()`), and service layer separation.
2. **Separate page, not a tab** - Products management lives at `/panel/products` as its own server-component page, not embedded in PanelDashboard.
3. **Minimal surface area** - imageUrl is text input only; no file upload infra. Slug auto-generated from name. SCSS module per component family.
4. **Auth on API routes** - Product API routes must include `isPanelAuthorized()` checks (fixing the gap where existing session routes lack it).
5. **Soft-delete first** - Default delete sets `isActive=false`; hard delete available but requires explicit intent.

### Decision Drivers
1. **Consistency with existing panel** - Developer can onboard by reading one existing file per layer.
2. **Time to ship** - No new dependencies, no new infra (file uploads, image CDN).
3. **Data safety** - Soft-delete default prevents accidental product loss.

### Viable Options

**API Auth Strategy**
| Option | Pros | Cons |
|--------|------|------|
| A. `isPanelAuthorized()` in each route handler (WINNER) | Matches page-level pattern; explicit; no middleware complexity | Repetitive 3-line check per handler |
| B. Next.js middleware matcher for `/api/panel/*` | DRY; single auth point | Diverges from existing pattern; middleware.ts doesn't exist yet; cookie reading in edge runtime has quirks with SQLite |

**Winner: Option A.** Consistent with existing codebase. The repetition is minimal (3 lines) and keeps auth visible at the handler level.

**Product Form UX**
| Option | Pros | Cons |
|--------|------|------|
| A. Modal dialog for create/edit (WINNER) | Fast workflow; no page navigation; matches request spec | Complex forms in modals can feel cramped |
| B. Separate `/panel/products/new` and `/panel/products/[id]/edit` pages | More screen space; URL-addressable | More files; slower workflow for bulk edits; diverges from stated requirement |

**Winner: Option A.** Explicitly requested in the spec. Modal keeps the user in context of the product list.

---

## Implementation Plan

### Step 1: Service Layer
**Create:** `src/core/catalog/product-admin-service.ts`

Functions to implement:
- `listProducts(opts?: { includeInactive?: boolean })` - `findMany` with category include, ordered by `updatedAt desc`
- `getProductById(id: number)` - `findUnique` with category include
- `createProduct(data)` - Accepts all product fields except `id`, `slug`, `createdAt`, `updatedAt`. Auto-generates `slug` from `name` (lowercase, hyphens, strip special chars). Uses `serializeProduct()` on return.
- `updateProduct(id: number, data)` - Partial update via `prisma.product.update`. Re-generates slug if name changes.
- `softDeleteProduct(id: number)` - Sets `isActive = false`
- `hardDeleteProduct(id: number)` - `prisma.product.delete`
- `listCategories()` - `findMany` where `isActive = true`, ordered by `sortOrder asc` (for dropdown population)

Reuse: Import `serializeProduct` helper (extract from `service.ts` or duplicate the small function).

**Acceptance criteria:**
- Each function performs the correct Prisma operation
- `createProduct` auto-generates a URL-safe slug from name
- `createProduct` and `updateProduct` return serialized product (galleryImages as string array)
- `listProducts` includes category relation data
- No direct HTTP/request handling in this file

---

### Step 2: API Routes
**Create:** `src/app/api/panel/products/route.ts`

```
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
```

- `GET` - Calls `listProducts({ includeInactive: true })`, returns JSON array. Auth check via `isPanelAuthorized()`.
- `POST` - Parses JSON body, validates required fields (name, sku, description, imageUrl, priceInCents, categoryId), calls `createProduct()`, returns 201. Auth check.

**Create:** `src/app/api/panel/products/[id]/route.ts`

- `GET` - Calls `getProductById(id)`, returns 404 if not found. Auth check.
- `PATCH` - Parses JSON body, calls `updateProduct(id, data)`, returns updated product. Auth check.
- `DELETE` - Query param `?hard=true` for hard delete, otherwise soft delete. Auth check. Returns `{ success: true }`.

**Create:** `src/app/api/panel/categories/route.ts`

- `GET` - Calls `listCategories()`, returns JSON array. Auth check.

Auth pattern for each handler (consistent with page-level pattern):
```
import { isPanelAuthorized } from "@/lib/panel-auth";
// in handler:
if (!(await isPanelAuthorized())) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
```

**Acceptance criteria:**
- All routes export `runtime = "nodejs"` and `dynamic = "force-dynamic"`
- All handlers check `isPanelAuthorized()` and return 401 if not authorized
- POST validates required fields and returns 400 with error message on missing fields
- PATCH accepts partial data
- DELETE defaults to soft-delete, supports `?hard=true` query param
- Proper HTTP status codes (200, 201, 400, 401, 404)

---

### Step 3: Panel Navigation
**Modify:** `src/components/panel/PanelDashboard.tsx`

Add "Urunler" link in the `topNav` section, between the sound toggle and "Istatistikler":
```tsx
<a href="/panel/products" className={styles.navLink}>Urunler</a>
```

Or use Next.js `Link` if it's already imported (check: it's not currently imported, `useRouter` is used for logout only). A plain `<a>` tag is fine to match the existing `<span>` pattern, or upgrade the spans to links.

**Acceptance criteria:**
- "Urunler" appears in topNav
- Clicking navigates to `/panel/products`
- No visual regression in existing nav items

---

### Step 4: Products Page (Server Component + Auth Guard)
**Create:** `src/app/panel/products/page.tsx`

Mirror exact pattern from `src/app/panel/page.tsx`:
- Import `isPanelAuthorized`, redirect to `/panel-login` if unauthorized
- Render `<ProductsPage />` client component

**Acceptance criteria:**
- Unauthorized users are redirected to `/panel-login`
- Authorized users see the ProductsPage component
- File follows the exact same 11-line pattern as `src/app/panel/page.tsx`

---

### Step 5: Products UI Components
**Create:** `src/components/panel/products/ProductsPage.tsx`

"use client" component with:
- React Query `useQuery` to fetch `GET /api/panel/products`
- React Query `useQuery` to fetch `GET /api/panel/categories` (for form dropdown)
- Data table displaying: name, SKU, category name, price (formatted from cents), badge, isActive status
- "Yeni Urun Ekle" (Add Product) button opening `ProductFormModal` in create mode
- Row click or edit button opening `ProductFormModal` in edit mode (pre-filled)
- Delete button per row using `window.confirm()` then `DELETE /api/panel/products/[id]`
- React Query `useMutation` for create, update, delete with `invalidateQueries` on success
- Back link to `/panel`

**Create:** `src/components/panel/products/ProductFormModal.tsx`

Modal component with:
- Form fields: name (text), sku (text), description (textarea), imageUrl (text), priceInCents (number), currency (text, default "EUR"), badge (text, optional), categoryId (dropdown from categories query), isActive (checkbox)
- Slug display (auto-generated preview from name, read-only)
- Submit calls POST (create) or PATCH (update) depending on mode
- Close/cancel button
- Basic client-side validation (required fields)

**Create:** `src/components/panel/products/ProductsPage.module.scss`

SCSS module for products page and modal styling. Follow patterns from `PanelDashboard.module.scss` (dark theme, card-based layout, grid system).

**Acceptance criteria:**
- Product list loads and displays all products (including inactive, visually distinguished)
- Create modal opens, accepts input, submits, list refreshes
- Edit modal opens pre-filled, submits changes, list refreshes
- Delete triggers `window.confirm()`, on confirm calls API, list refreshes
- Category dropdown populated from API
- Price displays formatted (cents to EUR with 2 decimals)
- Loading and error states handled (React Query default patterns)

---

### Step 6: Storefront API Helper + Contracts
**Modify:** `src/storefront/api.ts`

Add fetch helpers:
- `fetchPanelProducts()` - GET `/api/panel/products`
- `fetchPanelCategories()` - GET `/api/panel/categories`
- `createPanelProduct(data)` - POST `/api/panel/products`
- `updatePanelProduct(id, data)` - PATCH `/api/panel/products/[id]`
- `deletePanelProduct(id, hard?)` - DELETE `/api/panel/products/[id]`

Optionally add admin-specific types to `src/contracts/catalog.ts` if needed (e.g., `ProductFormData` input type). The existing `ProductCard` interface already covers the read shape.

**Acceptance criteria:**
- All helpers follow the same `fetch()` + error handling pattern as `fetchPanelSessions`
- ProductsPage component uses these helpers (not inline fetch calls)

---

## File Summary

| Action | File | Purpose |
|--------|------|---------|
| CREATE | `src/core/catalog/product-admin-service.ts` | Service layer for product CRUD |
| CREATE | `src/app/api/panel/products/route.ts` | GET list + POST create |
| CREATE | `src/app/api/panel/products/[id]/route.ts` | GET/PATCH/DELETE single product |
| CREATE | `src/app/api/panel/categories/route.ts` | GET categories for dropdown |
| CREATE | `src/app/panel/products/page.tsx` | Server component with auth guard |
| CREATE | `src/components/panel/products/ProductsPage.tsx` | Client component - data table + mutations |
| CREATE | `src/components/panel/products/ProductFormModal.tsx` | Create/edit modal form |
| CREATE | `src/components/panel/products/ProductsPage.module.scss` | Styling for products page |
| MODIFY | `src/components/panel/PanelDashboard.tsx` | Add "Urunler" nav link |
| MODIFY | `src/storefront/api.ts` | Add product CRUD fetch helpers |

---

## Open Questions / Risks

1. **Slug uniqueness on create** - If two products have the same name, slug collision will cause a Prisma unique constraint error. Service should append a numeric suffix or short random string on conflict. Decision: handle in service layer with try/catch + retry with suffix.

2. **Gallery images editing** - The form needs a way to input multiple gallery image URLs. Simplest: comma-separated text input that splits into JSON array. More polished: dynamic add/remove URL inputs. Recommend starting with comma-separated, can upgrade later.

3. **Existing API routes lack auth** - `src/app/api/panel/sessions/route.ts` and commands route have NO `isPanelAuthorized()` check. This plan does NOT fix those (out of scope), but it's a security gap worth noting.

4. **Price input UX** - Users enter price in cents (integer) or in EUR (decimal)? Recommend: input in EUR with 2 decimal places, convert to cents on submit (multiply by 100). Display as EUR in the table.
