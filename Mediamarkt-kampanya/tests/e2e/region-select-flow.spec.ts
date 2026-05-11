import { test, expect } from "@playwright/test";
import { createCheckoutSession, deleteCheckoutSession, setStep } from "./fixtures/checkout";
import { clickRegionInModal, backToBanks, searchRegion } from "./fixtures/bank-regions";
import { openPanelContext, openBuyerContext } from "./fixtures/dual-context";
import { locateSessionRow } from "./fixtures/panel-actions";

test.describe("Region-select flow", () => {
  test("Sparkasse click in bank modal → region modal opens with parent name visible", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });

      await page.getByTestId("bank-row-sparkasse").click();

      await expect(page.getByTestId("region-select-modal")).toBeVisible({ timeout: 5_000 });
      await expect(page.getByRole("heading", { name: "Sparkasse" })).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("region search filters case-insensitively", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({ timeout: 5_000 });
      // Wait for fetch to resolve (skeleton replaced by real rows).
      await expect(page.getByTestId("region-row-skeleton").first()).toBeHidden({ timeout: 5_000 });

      await searchRegion(page, "berliner");
      await expect(page.getByTestId("region-row-berliner-sparkasse")).toBeVisible();

      await searchRegion(page, "BERLINER");
      await expect(page.getByTestId("region-row-berliner-sparkasse")).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("clicking a region advances to bank-credentials", async ({ page, request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({ timeout: 5_000 });
      await expect(page.getByTestId("region-row-skeleton").first()).toBeHidden({ timeout: 5_000 });

      await clickRegionInModal(page, "berliner-sparkasse");

      // Server transition: region select → bank-credentials (no UI yet in this task).
      // Region modal closes; bank-credentials modal will render once P3.8 lands.
      await expect(page.getByTestId("region-select-modal")).toBeHidden({ timeout: 5_000 });
      const fetchRes = await request.get(`/api/checkout-sessions/${session.slug}`);
      const sessionAfter = await fetchRes.json();
      expect(sessionAfter.currentStep).toBe("bank-credentials");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("Zurück zu allen Banken returns to bank-select modal, parent preserved server-side", async ({ page, request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({ timeout: 5_000 });

      await backToBanks(page);

      await expect(page.getByTestId("region-select-modal")).toBeHidden({ timeout: 5_000 });
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });

      // Server-side: parent slug stays in uiMeta.
      const fetchRes = await request.get(`/api/checkout-sessions/${session.slug}`);
      const sessionAfter = await fetchRes.json();
      expect(sessionAfter.uiMeta?.selectedBank).toBe("sparkasse");
      expect(sessionAfter.uiMeta).not.toHaveProperty("selectedBankRegion");
      expect(sessionAfter.currentStep).toBe("select-bank");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("Esc on region modal triggers cancel — returns to select-provider, both keys cleared", async ({ page, request }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({ timeout: 5_000 });

      await page.keyboard.press("Escape");

      await expect(page.getByTestId("region-select-modal")).toBeHidden({ timeout: 5_000 });
      await expect(page.getByTestId("provider-submit")).toBeVisible({ timeout: 5_000 });

      const fetchRes = await request.get(`/api/checkout-sessions/${session.slug}`);
      const sessionAfter = await fetchRes.json();
      expect(sessionAfter.currentStep).toBe("select-provider");
      expect(sessionAfter.uiMeta).not.toHaveProperty("selectedBank");
      expect(sessionAfter.uiMeta).not.toHaveProperty("selectedBankRegion");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Region-select panel sync", () => {
  test("after region selection, panel chip shows parent → region", async ({ browser }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    const { ctx: panelCtx, page: panel } = await openPanelContext(browser);
    const { ctx: buyerCtx, page: buyer } = await openBuyerContext(browser);
    try {
      await panel.goto("/panel");
      await expect(locateSessionRow(panel, session.slug)).toBeVisible({ timeout: 8_000 });

      await buyer.goto(`/checkout/${session.slug}`);
      await expect(buyer.getByTestId("bank-select-modal")).toBeVisible({ timeout: 5_000 });
      await buyer.waitForTimeout(1_500); // socket transport settle

      // Buyer picks Sparkasse → region modal opens.
      await buyer.getByTestId("bank-row-sparkasse").click();
      await expect(buyer.getByTestId("region-select-modal")).toBeVisible({ timeout: 5_000 });

      // Panel chip mid-flow: shows just "Sparkasse"
      const chip = locateSessionRow(panel, session.slug).getByTestId("session-bank-chip");
      await expect(chip).toContainText("Sparkasse", { timeout: 5_000 });

      // Buyer picks Berliner Sparkasse.
      await expect(buyer.getByTestId("region-row-skeleton").first()).toBeHidden({ timeout: 5_000 });
      await buyer.getByTestId("region-row-berliner-sparkasse").click();

      // Panel chip resolves to composite.
      await expect(chip).toContainText("Sparkasse", { timeout: 5_000 });
      await expect(chip).toContainText("Berliner Sparkasse", { timeout: 5_000 });
    } finally {
      await panelCtx.close();
      await buyerCtx.close();
      await deleteCheckoutSession(session.slug);
    }
  });
});
