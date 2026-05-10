import { test, expect } from "@playwright/test";
import { createCheckoutSession, deleteCheckoutSession, setStep } from "./fixtures/checkout";
import { clickRegionInModal, backToBanks, searchRegion } from "./fixtures/bank-regions";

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

  test("clicking a region advances to processing-loading", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({ timeout: 5_000 });
      await expect(page.getByTestId("region-row-skeleton").first()).toBeHidden({ timeout: 5_000 });

      await clickRegionInModal(page, "berliner-sparkasse");

      await expect(page.getByTestId("region-select-modal")).toBeHidden({ timeout: 5_000 });
      await expect(
        page.getByRole("heading", { name: "Zahlung wird autorisiert" }),
      ).toBeVisible();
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
