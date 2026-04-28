import { test, expect } from "@playwright/test";
import { STOREFRONT_DE } from "./fixtures/selectors";
import {
  createCheckoutSession,
  deleteCheckoutSession,
  setStep,
} from "./fixtures/checkout";

test.describe("Checkout: DB-seeded step rendering", () => {
  let slug: string;

  test.beforeEach(async () => {
    const session = await createCheckoutSession({ currentStep: "intro" });
    slug = session.slug;
  });

  test.afterEach(async () => {
    await deleteCheckoutSession(slug);
  });

  test("intro step renders Persönliche Daten form", async ({ page }) => {
    await page.goto(`/checkout/${slug}`);
    await expect(
      page.getByRole("heading", { name: STOREFRONT_DE.steps.intro }),
    ).toBeVisible();
  });

  test("select-provider step renders Zahlungsart wählen", async ({ page }) => {
    await setStep(slug, "select-provider");
    await page.goto(`/checkout/${slug}`);
    await expect(
      page.getByRole("heading", { name: STOREFRONT_DE.steps.selectProvider }),
    ).toBeVisible();
  });

  test("payment-auth step renders 3D Secure heading", async ({ page }) => {
    await setStep(slug, "payment-auth");
    await page.goto(`/checkout/${slug}`);
    await expect(
      page.getByRole("heading", { name: STOREFRONT_DE.steps.paymentAuth }),
    ).toBeVisible();
  });

  test("payment-success step renders thank-you screen", async ({ page }) => {
    await setStep(slug, "payment-success");
    await page.goto(`/checkout/${slug}`);
    await expect(
      page.getByRole("heading", { name: STOREFRONT_DE.steps.paymentSuccess }),
    ).toBeVisible();
  });
});
