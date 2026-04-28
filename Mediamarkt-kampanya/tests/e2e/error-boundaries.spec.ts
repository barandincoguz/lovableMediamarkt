import { test, expect } from "@playwright/test";
import { STOREFRONT_DE, PANEL_TR } from "./fixtures/selectors";
import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";

test.describe("ErrorBoundary fallbacks", () => {
  test("checkout boundary catches render crash and shows German fallback with retry escalation", async ({
    page,
  }) => {
    const session = await createCheckoutSession({ currentStep: "intro" });
    try {
      await page.goto(`/checkout/${session.slug}?__force_crash`);

      await expect(
        page.getByRole("heading", {
          name: STOREFRONT_DE.errorBoundary.headline,
        }),
      ).toBeVisible();

      const retryButton = page.getByRole("button", {
        name: STOREFRONT_DE.errorBoundary.retryButton,
      });
      await expect(retryButton).toBeVisible();
      await retryButton.click();
      // After 1st retry the soft retry still shows because the throw repeats.
      await expect(retryButton).toBeVisible();
      await retryButton.click();

      // After 2nd retry the button label flips to the hard reload variant.
      await expect(
        page.getByRole("button", {
          name: STOREFRONT_DE.errorBoundary.reloadButton,
        }),
      ).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});
