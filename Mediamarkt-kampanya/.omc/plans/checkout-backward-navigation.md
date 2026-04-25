# Plan: Backward Navigation for Checkout Progress Bar

**Date:** 2026-04-26
**Complexity:** LOW (2-3 files, single new endpoint, minimal UI change)

---

## RALPLAN-DR Summary

### Principles
1. **DB is source of truth** — all navigation changes must persist to `CheckoutSession.currentStep` before the UI reflects them.
2. **Operator sync** — every step change must emit a socket `step-updated` event so the panel stays consistent.
3. **Minimal surface area** — reuse existing workflow infrastructure (`applyPanelCommand`, `submitTransitions` patterns) rather than adding a parallel system.
4. **Safety by default** — block backward nav during processing/terminal states; only completed steps are clickable.

### Decision Drivers (Top 3)
1. **Consistency with forward flow** — backward navigation should mirror forward flow's DB-update + socket-emit pattern.
2. **Minimal code footprint** — avoid new abstractions; a single API route + a small engine helper + UI click handler is sufficient.
3. **No regressions to forward flow** — backward nav is additive; `submitTransitions` and `applyPanelCommand` remain untouched.

### Viable Options

| | Option A: New dedicated `/navigate` endpoint | Option B: Extend existing `/submit` endpoint with direction param |
|---|---|---|
| **Description** | Add `POST /api/checkout-sessions/[slug]/navigate` that accepts `{ targetStep }` and validates it is a backward move | Add optional `direction: "back"` + `targetStep` to the existing submit endpoint |
| **Pros** | Clean separation of concerns; no risk of breaking forward submit; easier to audit/remove later | Fewer files to touch; single endpoint for all step changes |
| **Cons** | One additional route file (trivial) | Muddies the submit contract; forward submit uses transition map while backward uses target step — mixed semantics; higher regression risk |

**Recommended: Option A** — dedicated `/navigate` endpoint. The concerns are genuinely different (forward = transition map lookup, backward = validated jump to a prior step). One extra route file is negligible cost for clean separation.

---

## Step-Group to Target Step Mapping

| Progress Bar Group | Label | Steps in group | Click target (first step of group) |
|---|---|---|---|
| Group 1 | Lieferadresse | `intro` | `intro` |
| Group 2 | Zahlung | `select-provider`, `checkout-identity` | `select-provider` |
| Group 3 | Verifizierung | `payment-auth`, `processing-*` | `payment-auth` |

**Navigation rule:** Clicking a done group circle navigates to the *first step* of that group. Group 3 is only clickable if the user has moved past it (which in practice is rare/impossible since processing states are blocked).

---

## API Contract

```
POST /api/checkout-sessions/[slug]/navigate

Request body:
{
  "targetStep": "intro" | "select-provider"   // only valid backward targets
}

Response 200:
{
  "success": true,
  "session": { "currentStep": "intro", ... }
}

Response 400:
{
  "error": "Cannot navigate backward during processing states"
}
// OR
{
  "error": "Target step is not before current step"
}

Side effects:
- Updates CheckoutSession.currentStep in DB
- Emits socket "step-updated" event with new step
```

---

## File Change List

### 1. `src/app/api/checkout-sessions/[slug]/navigate/route.ts` (NEW)
- Create POST handler
- Look up session by slug
- Validate: current step is NOT in blocked set (`processing-loading`, `processing-wait`, `processing-wait-2`, `payment-success`)
- Validate: targetStep comes BEFORE currentStep in `WORKFLOW_STEPS` order
- Validate: targetStep is a valid group-first step (`intro`, `select-provider`, or `payment-auth`)
- Update `CheckoutSession.currentStep` in DB via Prisma
- Emit socket `step-updated` event with the new step
- Return updated session

### 2. `src/components/checkout/CheckoutExperience.tsx` (MODIFY)
- Make `done` step circles clickable (add `onClick` handler + `cursor-pointer` style)
- Add `navigateBackMutation` using the same mutation pattern as `submitMutation`
- Map clicked group index to target step using the group-target mapping
- Show loading/pending indicator on the clicked circle while mutation is in flight
- Guard: skip click handler if current step is in the blocked processing set
- Guard: skip click handler if clicked group is current or future (not `done`)

### 3. `src/core/workflow/engine.ts` (MODIFY — minor)
- Export a helper: `isStepBefore(candidate: string, current: string): boolean` that compares indices in `WORKFLOW_STEPS`
- Export the blocked-steps set: `NON_NAVIGABLE_STEPS = ['processing-loading', 'processing-wait', 'processing-wait-2', 'payment-success']`
- (These are pure utility additions; no changes to existing `submitTransitions` or `applyPanelCommand`)

---

## Edge Cases

| Edge Case | Handling |
|---|---|
| User clicks current group (not done) | Click handler is a no-op; only `done` groups have the onClick attached |
| User clicks future group | No onClick attached; future steps are not styled as clickable |
| User is in `processing-loading/wait/wait-2/payment-success` | Frontend disables all backward clicks; API returns 400 as a safety net |
| Race condition: two rapid backward clicks | Mutation disables further clicks while in-flight (pending state on circle); API is idempotent — second call either succeeds to same step or gets "target is not before current" |
| Operator panel sends `reset-flow` while user clicks back | Socket `session-reset` listener already resets UI to intro; the navigate mutation response is stale but harmless since socket event wins |
| Panel sends `show-loading` while backward nav is in flight | Processing state blocks apply via `applyPanelCommand`; if the panel pushes a processing step, the next socket event overrides the backward nav result |
| Target step validation — user crafts request with `payment-auth` as target when on `select-provider` | API rejects: target must be strictly before current step in WORKFLOW_STEPS order |
| Session not found | API returns 404, consistent with existing endpoints |

---

## Task Flow (3 Steps)

### Step 1: Engine utilities
- Add `isStepBefore()` and `NON_NAVIGABLE_STEPS` to `engine.ts`
- **Acceptance:** Both are exported and usable; no existing exports or logic changed

### Step 2: Navigate API endpoint
- Create `/api/checkout-sessions/[slug]/navigate/route.ts`
- **Acceptance:** POST with valid targetStep updates DB and emits socket event; POST with invalid targetStep or blocked state returns 400; missing session returns 404

### Step 3: Frontend click handling
- Wire up done-step circles with onClick, mutation, loading state, and guards
- **Acceptance:** Done circles show pointer cursor and are clickable; clicking navigates to correct group-first step; loading spinner shows during mutation; non-done circles are inert; processing states block all backward clicks

---

## Success Criteria
- Clicking a completed step group circle navigates back to the first step of that group
- DB `currentStep` is updated and socket event fires on every backward navigation
- Forward flow is completely untouched (no changes to `submitTransitions` or `applyPanelCommand`)
- Processing states block backward navigation at both frontend and API layers
- Clicked circle shows loading indicator while mutation is in flight
