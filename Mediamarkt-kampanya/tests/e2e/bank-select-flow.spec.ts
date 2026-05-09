import { test, expect, request as playwrightRequest } from "@playwright/test";
import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";

const PANEL_STORAGE_STATE = "playwright/.auth/panel.json";
const BASE_URL = "http://127.0.0.1:3000";

test.describe("Bank-select flow", () => {
  test("REQUIRED REGRESSION: reset-flow clears uiMeta.selectedBank", async () => {
    // Seed a session with selectedBank set (via forward submit on select-bank).
    const session = await createCheckoutSession({ currentStep: "select-bank" });

    // Panel endpoint is auth-gated — create an authenticated request context
    // using the storage state written by globalSetup. This keeps the file as
    // bank-select-flow.spec.ts (not panel-*.spec.ts) so Tasks 7-11 can append
    // browser-level tests here without needing chromium-panel project.
    const panelCtx = await playwrightRequest.newContext({
      baseURL: BASE_URL,
      storageState: PANEL_STORAGE_STATE,
    });

    try {
      const submitRes = await panelCtx.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      expect(submitRes.status()).toBe(200);
      const afterSubmit = await submitRes.json();
      expect(afterSubmit.uiMeta?.selectedBank).toBe("sparkasse");

      // Operator issues reset-flow.
      const resetRes = await panelCtx.post(
        `/api/panel/sessions/${session.slug}/commands`,
        { data: { commandType: "reset-flow" } },
      );
      expect(resetRes.status()).toBe(200);
      const afterReset = await resetRes.json();

      // The KEY must be absent — not just falsy.
      expect(afterReset.uiMeta).not.toHaveProperty("selectedBank");
      // Other keys also gone (full uiMeta replacement).
      expect(afterReset.uiMeta).not.toHaveProperty("lastPayload");
      // Reset-flow's own metadata IS present.
      expect(afterReset.uiMeta?.lastPanelCommand).toBe("reset-flow");
      expect(afterReset.currentStep).toBe("intro");
    } finally {
      await panelCtx.dispose();
      await deleteCheckoutSession(session.slug);
    }
  });
});
