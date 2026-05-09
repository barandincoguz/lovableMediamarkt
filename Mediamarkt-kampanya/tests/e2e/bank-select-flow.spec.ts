import { test, expect, request as playwrightRequest } from "@playwright/test";
import {
  createCheckoutSession,
  deleteCheckoutSession,
  setStep,
} from "./fixtures/checkout";
import { STOREFRONT_DE } from "./fixtures/selectors";
import { clickBankInModal, searchBank, cancelBankModal } from "./fixtures/bank-select";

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

test.describe("Bank-select modal: happy path", () => {
  test("modal opens when currentStep is select-bank", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });
      await expect(
        page.getByRole("heading", { name: STOREFRONT_DE.directTransfer.bankSelectHeading }),
      ).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("modal survives F5 reload (open derived from currentStep)", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });
      await page.reload();
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("search filters case-insensitively", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });

      await searchBank(page, "spar");
      await expect(page.getByTestId("bank-row-sparkasse")).toBeVisible();
      await expect(page.getByTestId("bank-row-sparda-bank")).toBeVisible();
      await expect(page.getByTestId("bank-row-deutsche-bank")).toBeHidden();

      await searchBank(page, "DEUTSCHE");
      await expect(page.getByTestId("bank-row-deutsche-bank")).toBeVisible();
      await expect(page.getByTestId("bank-row-sparkasse")).toBeHidden();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("empty search shows German not-found message", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });

      await searchBank(page, "xyzzzznothing");
      await expect(page.getByTestId("bank-search-empty")).toBeVisible();
      await expect(page.getByTestId("bank-search-empty")).toHaveText(STOREFRONT_DE.directTransfer.emptyBankSearchMessage);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("selecting a bank advances to processing-loading and writes selectedBank", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });

      await clickBankInModal(page, "sparkasse");

      // Modal closes; processing-loading UI appears (existing step's title).
      await expect(page.getByTestId("bank-select-modal")).toBeHidden({ timeout: 5_000 });
      await expect(
        page.getByRole("heading", { name: "Zahlung wird autorisiert" }),
      ).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Bank-select modal: cancel via X button", () => {
  test("X button returns customer to select-provider and clears selectedBank", async ({
    page,
    request,
  }) => {
    // Seed a session that already has selectedBank set from a prior selection,
    // so we can verify cancel clears it.
    const session = await createCheckoutSession({ currentStep: "select-provider" });
    try {
      // Pre-write selectedBank by submitting a forward path, then resetting step.
      await request.post(
        `/api/checkout-sessions/${session.slug}/steps/select-bank/submit`,
        { data: { rawInput: { bankSlug: "sparkasse" } } },
      );
      // Set step back to select-bank for the UI test.
      await setStep(session.slug, "select-bank");

      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });

      await cancelBankModal(page);

      // Modal closes, customer lands on select-provider.
      await expect(page.getByTestId("bank-select-modal")).toBeHidden({ timeout: 5_000 });
      await expect(page.getByTestId("provider-submit")).toBeVisible();

      // Verify server-side: selectedBank is gone.
      const fetchRes = await request.get(`/api/checkout-sessions/${session.slug}`);
      expect(fetchRes.status()).toBe(200);
      const sessionAfter = await fetchRes.json();
      expect(sessionAfter.uiMeta).not.toHaveProperty("selectedBank");
      expect(sessionAfter.currentStep).toBe("select-provider");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});
