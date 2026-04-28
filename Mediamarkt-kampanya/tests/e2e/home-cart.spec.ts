import { test, expect } from "@playwright/test";
import { STOREFRONT_DE } from "./fixtures/selectors";

test.describe("Storefront: home and cart", () => {
  test("homepage responds 200 and renders without throwing", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.ok()).toBeTruthy();
  });

  test("cart launcher: empty → add sample → proceed to checkout", async ({ page }) => {
    await page.goto("/checkout");

    await expect(
      page.getByRole("heading", { name: STOREFRONT_DE.emptyCartHeading }),
    ).toBeVisible();

    await page.getByTestId("empty-cart-add-sample").first().click();

    await expect(
      page.getByRole("heading", { name: STOREFRONT_DE.cartHeading }),
    ).toBeVisible();

    const proceed = page.getByRole("button", {
      name: STOREFRONT_DE.proceedToCheckoutButton,
    });
    await expect(proceed).toBeVisible();
    await proceed.click();

    await page.waitForURL(/\/checkout\/[a-z0-9-]+/i, { timeout: 10_000 });
    expect(page.url()).toMatch(/\/checkout\/[a-z0-9-]+/i);
  });
});
