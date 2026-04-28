import { test, expect } from "@playwright/test";
import { PANEL_TR } from "./fixtures/selectors";

test("panel boundary catches render crash and shows Turkish fallback with retry escalation", async ({
  page,
}) => {
  await page.goto("/panel?__force_crash");

  await expect(
    page.getByRole("heading", { name: PANEL_TR.errorBoundary.headline }),
  ).toBeVisible();

  const retryButton = page.getByRole("button", {
    name: PANEL_TR.errorBoundary.retryButton,
  });
  await expect(retryButton).toBeVisible();
  await retryButton.click();
  await expect(retryButton).toBeVisible();
  await retryButton.click();

  await expect(
    page.getByRole("button", { name: PANEL_TR.errorBoundary.reloadButton }),
  ).toBeVisible();
});
