import { test, expect, type BrowserContext, type Page } from "@playwright/test";

import { STOREFRONT_DE, PANEL_TR } from "./fixtures/selectors";
import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";
import { openBuyerContext, openPanelContext } from "./fixtures/dual-context";
import {
  clickApprove,
  clickReset,
  clickWaitOption,
  locateSessionRow,
  sendOperatorMessage,
} from "./fixtures/panel-actions";

type Pair = {
  panelCtx: BrowserContext;
  panel: Page;
  buyerCtx: BrowserContext;
  buyer: Page;
  slug: string;
};

async function setUp(browser: import("@playwright/test").Browser): Promise<Pair> {
  const session = await createCheckoutSession({ currentStep: "intro" });
  const { ctx: panelCtx, page: panel } = await openPanelContext(browser);
  const { ctx: buyerCtx, page: buyer } = await openBuyerContext(browser);

  // Panel-first per spec: panel renders the session list before buyer joins
  // so the row is guaranteed visible before any command is issued.
  await panel.goto("/panel");
  await expect(locateSessionRow(panel, session.slug)).toBeVisible({
    timeout: 8_000,
  });

  await buyer.goto(`/checkout/${session.slug}`);
  await expect(
    buyer.getByRole("heading", { name: STOREFRONT_DE.steps.intro }),
  ).toBeVisible();

  // Give socket.io a moment to upgrade transport from long-polling to
  // websocket and complete its room join. Without this short settle,
  // the very first panel command can fire before the buyer is fully
  // listening, missing the step-updated event in tests that don't
  // include a setOffline cycle (which has its own settle window).
  await buyer.waitForTimeout(1_500);

  return { panelCtx, panel, buyerCtx, buyer, slug: session.slug };
}

async function tearDown(p: Pair) {
  await p.panelCtx.close();
  await p.buyerCtx.close();
  await deleteCheckoutSession(p.slug);
}

test.describe("Wave 3: live WebSocket sync (panel ↔ buyer)", () => {
  test("primary wait command transitions buyer to Bitte warten", async ({ browser }) => {
    const p = await setUp(browser);
    try {
      await clickWaitOption(p.panel, p.slug, PANEL_TR.cmd.waitOptionPrimary);
      await expect(
        p.buyer.getByRole("heading", { name: STOREFRONT_DE.steps.processingWait }),
      ).toBeVisible({ timeout: 5_000 });
    } finally {
      await tearDown(p);
    }
  });

  test("secondary wait command also lands on Bitte warten", async ({ browser }) => {
    const p = await setUp(browser);
    try {
      await clickWaitOption(p.panel, p.slug, PANEL_TR.cmd.waitOptionSecondary);
      await expect(
        p.buyer.getByRole("heading", { name: STOREFRONT_DE.steps.processingWait }),
      ).toBeVisible({ timeout: 5_000 });
    } finally {
      await tearDown(p);
    }
  });

  test("operator message reaches buyer verbatim on manual-review-message", async ({
    browser,
  }) => {
    const p = await setUp(browser);
    const message = "Lütfen kartınızı kontrol edin";
    try {
      await sendOperatorMessage(p.panel, p.slug, message);

      await expect(
        p.buyer.getByRole("heading", {
          name: STOREFRONT_DE.steps.manualReviewMessage,
        }),
      ).toBeVisible({ timeout: 5_000 });
      await expect(p.buyer.getByText(message)).toBeVisible();
    } finally {
      await tearDown(p);
    }
  });

  test("approve transitions buyer to payment-success", async ({ browser }) => {
    const p = await setUp(browser);
    try {
      await clickApprove(p.panel, p.slug);
      await expect(
        p.buyer.getByRole("heading", { name: STOREFRONT_DE.steps.paymentSuccess }),
      ).toBeVisible({ timeout: 5_000 });
    } finally {
      await tearDown(p);
    }
  });

  test("reset returns buyer to intro after a wait", async ({ browser }) => {
    const p = await setUp(browser);
    try {
      // First push the buyer off intro so reset has somewhere to revert FROM.
      await clickWaitOption(p.panel, p.slug, PANEL_TR.cmd.waitOptionPrimary);
      await expect(
        p.buyer.getByRole("heading", { name: STOREFRONT_DE.steps.processingWait }),
      ).toBeVisible({ timeout: 5_000 });

      // Let buyer's react-query cache fully settle before the next command.
      // Without this, reset can race with the wait's setQueryData.
      await p.buyer.waitForTimeout(500);

      await clickReset(p.panel, p.slug);
      await expect(
        p.buyer.getByRole("heading", { name: STOREFRONT_DE.steps.intro }),
      ).toBeVisible({ timeout: 8_000 });
    } finally {
      await tearDown(p);
    }
  });

  test("brief disconnect does not trip the boundary; subsequent commands still work", async ({
    browser,
  }) => {
    const p = await setUp(browser);
    try {
      await p.buyerCtx.setOffline(true);
      await p.buyer.waitForTimeout(2_000);
      await p.buyerCtx.setOffline(false);

      // Boundary fallback should NOT have rendered.
      await expect(
        p.buyer.getByRole("heading", {
          name: STOREFRONT_DE.errorBoundary.headline,
        }),
      ).not.toBeVisible();

      // After reconnection, panel commands should still drive the UI.
      await clickWaitOption(p.panel, p.slug, PANEL_TR.cmd.waitOptionPrimary);
      await expect(
        p.buyer.getByRole("heading", { name: STOREFRONT_DE.steps.processingWait }),
      ).toBeVisible({ timeout: 8_000 });
    } finally {
      await tearDown(p);
    }
  });
});
