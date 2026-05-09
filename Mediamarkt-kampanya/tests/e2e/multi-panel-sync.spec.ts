import { test, expect } from "@playwright/test";
import { PANEL_TR } from "./fixtures/selectors";
import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";
import { openPanelContext } from "./fixtures/dual-context";
import {
  clickApprove,
  locateSessionRow,
} from "./fixtures/panel-actions";

test.describe("Multi-panel: live session sync via panel-observer", () => {
  test("command from panel A reflects on panel B without manual refresh", async ({
    browser,
  }) => {
    const session = await createCheckoutSession({ currentStep: "intro" });
    const a = await openPanelContext(browser);
    const b = await openPanelContext(browser);
    try {
      await a.page.goto("/panel");
      await b.page.goto("/panel");

      await expect(locateSessionRow(a.page, session.slug)).toBeVisible({
        timeout: 8_000,
      });
      await expect(locateSessionRow(b.page, session.slug)).toBeVisible({
        timeout: 8_000,
      });

      const rowB = locateSessionRow(b.page, session.slug);
      const statusChipB = rowB.getByTestId("session-status-chip");
      await expect(statusChipB).toHaveText(PANEL_TR.statusLabels.active);

      // Let socket transports upgrade. Mirrors wave3's settle window —
      // without this, the very first command can fire before B's socket
      // has finished joining panel-observer.
      // TODO: replace with a join-room ack once the fixture exposes one — a
      // bare timeout is the most likely flake source on slow CI runners.
      await b.page.waitForTimeout(1_500);

      await clickApprove(a.page, session.slug);

      // Scope to the status chip specifically — "Başarılı" also appears in
      // the step chip when payment-success lands, so a row-wide getByText
      // would match two elements (and silently mask a stale-status regression).
      await expect(statusChipB).toHaveText(PANEL_TR.statusLabels.success, {
        timeout: 5_000,
      });
    } finally {
      await a.ctx.close();
      await b.ctx.close();
      await deleteCheckoutSession(session.slug);
    }
  });
});
