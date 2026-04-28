import { test, expect } from "@playwright/test";
import { PANEL_TR } from "./fixtures/selectors";

test.describe("Panel: authentication and dashboard render", () => {
  test("authorized cookie lands on /panel and dashboard renders", async ({ page }) => {
    await page.goto("/panel");

    await expect(page).toHaveURL(/\/panel(?:\/.*)?$/);
    await expect(page.getByText(PANEL_TR.dashboardBrand)).toBeVisible();
    await expect(
      page.getByRole("heading", { name: PANEL_TR.loginHeading }),
    ).not.toBeVisible();
  });

  test("login form rejects invalid password (no auth)", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: undefined });
    const page = await ctx.newPage();
    page.setDefaultTimeout(7_000);

    await page.goto("/panel-login");
    await expect(
      page.getByRole("heading", { name: PANEL_TR.loginHeading }),
    ).toBeVisible();

    await page.getByPlaceholder("Panel şifresini gir").fill("wrong-password-xyz");
    await page.getByRole("button", { name: PANEL_TR.loginSubmitButton }).click();

    await expect(page.getByText(PANEL_TR.loginInvalidPasswordError)).toBeVisible();
    await expect(page).toHaveURL(/\/panel-login$/);

    await ctx.close();
  });
});
