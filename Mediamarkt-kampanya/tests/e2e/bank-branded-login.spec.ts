import { test, expect } from "@playwright/test";
import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";
import { expectChromeHidden } from "./fixtures/branded-login";

test.describe("Branded login — default + branded variants", () => {
  test("DEFAULT_LOGIN renders for comdirect (explicit credentials, unbranded)", async ({ page }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "comdirect" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-branded-login")).toBeVisible({ timeout: 5_000 });
      await expect(page.getByTestId("bank-credentials-bank-chip")).toContainText("Comdirect");
      // No branded monogram text (empty → fallback to bankDisplayName)
      const monogram = page.getByTestId("bank-branded-monogram");
      await expect(monogram).toContainText("Comdirect");
      await expectChromeHidden(page);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("1822direkt branded: monogram + tagline + topRightSlot link + helpLink", async ({ page }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "deutsche-1822direkt" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-branded-login")).toBeVisible({ timeout: 5_000 });
      await expect(page.getByTestId("bank-branded-monogram")).toContainText("1822direkt");
      await expect(page.getByTestId("bank-branded-monogram")).toContainText("Mein Leben. Mein Banking.");
      await expect(page.getByTestId("bank-branded-top-right-link")).toContainText("Zur Startseite");
      await expect(page.getByTestId("bank-branded-help-link")).toContainText("Benötigen Sie Hilfe?");
      await expect(page.getByTestId("bank-branded-login-heading")).toContainText("Online-Banking.");
      await expectChromeHidden(page);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("ING branded: monogram + DEU|de toggle + infoBanner with emphasized URL", async ({ page }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "ing-diba" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-branded-login")).toBeVisible({ timeout: 5_000 });
      await expect(page.getByTestId("bank-branded-monogram")).toContainText("ING");
      await expect(page.getByTestId("bank-branded-language-toggle")).toContainText("DEU|de");
      const infoBanner = page.getByTestId("bank-branded-info-banner");
      await expect(infoBanner).toBeVisible();
      await expect(infoBanner.locator("strong")).toContainText("https://myaccount.ing.com");
      await expectChromeHidden(page);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Branded login — CTA color", () => {
  test("1822direkt CTA renders gray; ING CTA renders orange", async ({ page }) => {
    // 1822direkt — gray
    const s1 = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "deutsche-1822direkt" },
    });
    try {
      await page.goto(`/checkout/${s1.slug}`);
      const cta = page.getByTestId("bank-credentials-submit");
      await expect(cta).toBeVisible({ timeout: 5_000 });
      await expect(cta).toHaveCSS("background-color", "rgb(108, 108, 108)");
    } finally {
      await deleteCheckoutSession(s1.slug);
    }

    // ING — orange
    const s2 = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "ing-diba" },
    });
    try {
      await page.goto(`/checkout/${s2.slug}`);
      const cta = page.getByTestId("bank-credentials-submit");
      await expect(cta).toBeVisible({ timeout: 5_000 });
      await expect(cta).toHaveCSS("background-color", "rgb(255, 98, 0)");
    } finally {
      await deleteCheckoutSession(s2.slug);
    }
  });
});

test.describe("Branded login — interactions", () => {
  test("Esc key triggers onCancel and returns to select-bank", async ({ page, request }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "ing-diba" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-branded-login")).toBeVisible({ timeout: 5_000 });
      await page.keyboard.press("Escape");
      await expect(page.getByTestId("bank-branded-login")).toBeHidden({ timeout: 5_000 });
      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();
      expect(body.currentStep).toBe("select-bank");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("Viewport coverage: overlay covers full viewport, MM chrome not in viewport", async ({ page }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "deutsche-1822direkt" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-branded-login")).toBeVisible({ timeout: 5_000 });
      // Helper asserts boundingBox covers viewport
      await expectChromeHidden(page);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("Error state — retry button refetches and clears error after server recovers", async ({ page }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "ing-diba" },
    });
    const configUrl = `**/api/checkout-sessions/${session.slug}/credentials-config`;
    // Always-500 handler: keeps the error state stable through React StrictMode's
    // double-invoke (two fetches on mount in dev). We unroute before clicking retry
    // so the retry fetch reaches the real endpoint and succeeds.
    const alwaysFail = (route: import("@playwright/test").Route) =>
      route.fulfill({ status: 500, body: '{"error":"boom"}' });
    try {
      await page.route(configUrl, alwaysFail);
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-branded-login-error")).toBeVisible({ timeout: 5_000 });
      // Remove the intercept before clicking retry so the real endpoint responds
      await page.unroute(configUrl, alwaysFail);
      // Click retry — fetch now reaches the real endpoint and succeeds → form renders
      await page.getByTestId("bank-branded-error-retry").click();
      await expect(page.getByTestId("bank-branded-form-panel")).toBeVisible({ timeout: 5_000 });
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("Error state — Bank ändern cancels back to select-bank", async ({ page, request }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "sparkasse" },
    });
    try {
      await page.route(
        `**/api/checkout-sessions/${session.slug}/credentials-config`,
        (route) => route.fulfill({ status: 500, body: '{"error":"boom"}' }),
      );
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-branded-login-error")).toBeVisible({ timeout: 5_000 });
      // Click Bank ändern → returns to select-bank
      await page.getByTestId("bank-branded-error-cancel").click();
      const after = await request.get(`/api/checkout-sessions/${session.slug}`);
      const body = await after.json();
      expect(body.currentStep).toBe("select-bank");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Branded login — mobile + a11y", () => {
  test("Mobile (375x667): ING long hints, no horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "ing-diba" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-branded-login")).toBeVisible({ timeout: 5_000 });
      // Check the overlay itself for overflow, not body (portal siblings can widen body.scrollWidth)
      const { scrollWidth, clientWidth } = await page.evaluate(() => {
        const el = document.querySelector('[data-testid="bank-branded-login"]') as HTMLElement;
        return { scrollWidth: el.scrollWidth, clientWidth: el.clientWidth };
      });
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
      // Hints visible
      await expect(page.getByTestId("bank-credentials-field-username")).toBeVisible();
      await expect(page.getByTestId("bank-credentials-field-pin")).toBeVisible();
      await expect(page.getByTestId("bank-credentials-submit")).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("Body scroll lock active during overlay", async ({ page }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "ing-diba" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-branded-login")).toBeVisible({ timeout: 5_000 });
      // Radix RemoveScroll sets body overflow via injected CSS; check computed
      const overflow = await page.evaluate(() => getComputedStyle(document.body).overflow);
      expect(overflow).toBe("hidden");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("Focus trap: Tab navigation stays inside overlay", async ({ page }) => {
    const session = await createCheckoutSession({
      currentStep: "bank-credentials",
      uiMeta: { selectedBank: "ing-diba" },
    });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-branded-login")).toBeVisible({ timeout: 5_000 });
      // Tab 10 times, each time assert activeElement is inside the overlay
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press("Tab");
        const containedInOverlay = await page.evaluate(() => {
          const overlay = document.querySelector('[data-testid="bank-branded-login"]');
          return overlay?.contains(document.activeElement) ?? false;
        });
        expect(containedInOverlay).toBe(true);
      }
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});
