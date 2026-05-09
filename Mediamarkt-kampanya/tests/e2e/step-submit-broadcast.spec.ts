import { test, expect } from "@playwright/test";
import { PANEL_TR } from "./fixtures/selectors";
import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";
import { openPanelContext } from "./fixtures/dual-context";
import { locateSessionRow } from "./fixtures/panel-actions";

test.describe("Step submit: live broadcast to panels (no buyer browser)", () => {
  test("intro submit by HTTP transitions panel row to Ödeme Yöntemi", async ({
    browser,
  }) => {
    const session = await createCheckoutSession({ currentStep: "intro" });
    const { ctx, page: panel } = await openPanelContext(browser);
    try {
      await panel.goto("/panel");
      const row = locateSessionRow(panel, session.slug);
      await expect(row).toBeVisible({ timeout: 8_000 });

      // Confirm starting step.
      await expect(
        row.getByText(PANEL_TR.stepLabels.intro, { exact: true }),
      ).toBeVisible();

      // Let the panel-observer socket settle before submitting.
      await panel.waitForTimeout(1_500);

      // Submit the intro step directly via HTTP — no buyer browser involved.
      // The panel context's request inherits its base URL; the storefront
      // submit endpoint is public, so cookies don't matter.
      const res = await panel.request.post(
        `/api/checkout-sessions/${session.slug}/steps/intro/submit`,
        {
          data: {
            rawInput: {
              firstName: "Test",
              lastName: "User",
              street: "Teststraße",
              houseNumber: "1",
              postalCode: "10115",
              city: "Berlin",
              email: "test@example.de",
            },
          },
        },
      );
      expect(res.ok()).toBe(true);

      // Without the new emit, the panel keeps showing "Giriş" forever
      // (socket is connected → polling is off). With the new emit,
      // the row flips to "Ödeme Yöntemi" within seconds.
      await expect(
        row.getByText(PANEL_TR.stepLabels.selectProvider, { exact: true }),
      ).toBeVisible({ timeout: 5_000 });
    } finally {
      await ctx.close();
      await deleteCheckoutSession(session.slug);
    }
  });
});
