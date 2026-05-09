import { test, expect } from "@playwright/test";
import { STOREFRONT_DE } from "./fixtures/selectors";
import { createCheckoutSession, deleteCheckoutSession } from "./fixtures/checkout";
import { selectDirektueberweisung } from "./fixtures/payment-methods";

test.describe("select-provider: 8-method list with only Direktüberweisung active", () => {
  test("renders all 8 payment methods", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-provider" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      const ids = ["paypal", "klarna", "finanzierung", "apple-pay", "amazon-pay", "kartenzahlung", "vorkasse", "direktueberweisung"];
      for (const id of ids) {
        await expect(page.getByTestId(`payment-method-${id}`)).toBeVisible();
      }
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("Direktüberweisung is the only active method", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-provider" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("payment-method-direktueberweisung")).toHaveAttribute("data-status", "active");
      await expect(page.getByTestId("payment-method-paypal")).toHaveAttribute("data-status", "disabled");
      await expect(page.getByTestId("payment-method-klarna")).toHaveAttribute("data-status", "disabled");
      // Sanity: visible disabled hint
      await expect(page.getByTestId("payment-method-paypal").getByText(STOREFRONT_DE.directTransfer.disabledMethodHint)).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("disabled methods do not advance the flow when clicked", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-provider" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      // Disabled rows have pointer-events:none — clicking should not navigate.
      await page.getByTestId("payment-method-paypal").click({ force: true });
      // Still on select-provider after a brief wait.
      await page.waitForTimeout(500);
      await expect(page.getByTestId("provider-submit")).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("submitting Direktüberweisung advances to select-bank", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-provider" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await selectDirektueberweisung(page);
      // Eventual: bank-select modal appears (will be implemented Task 8 — for now,
      // accept any post-submit state where data-testid=provider-submit is gone).
      await expect(page.getByTestId("provider-submit")).toBeHidden({ timeout: 5_000 });
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});
