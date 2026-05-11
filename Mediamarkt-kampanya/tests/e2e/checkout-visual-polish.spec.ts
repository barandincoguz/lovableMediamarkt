import { test, expect } from "@playwright/test";
import {
  createCheckoutSession,
  deleteCheckoutSession,
} from "./fixtures/checkout";

test.describe("Visual polish — PSPFooter shared component", () => {
  test("BankSelectModal mounts PSPFooter with collapsed disclaimer", async ({
    page,
  }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      const toggle = page.getByTestId("psp-disclaimer-toggle");
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");

      // Panel is hidden in collapsed state.
      const panel = page.getByTestId("psp-disclaimer-panel");
      await expect(panel).toBeHidden();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("RegionSelectModal mounts the same PSPFooter", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      // Same testid present in region modal context — proves shared component.
      await expect(page.getByTestId("psp-disclaimer-toggle")).toBeVisible();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("disclaimer toggle expands and collapses", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await expect(page.getByTestId("bank-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      const toggle = page.getByTestId("psp-disclaimer-toggle");
      const panel = page.getByTestId("psp-disclaimer-panel");

      // Open
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(panel).toBeVisible();
      await expect(panel).toContainText("Zahlungsauslösedienstleister");
      await expect(panel.getByRole("link", { name: "Nutzungsbedingungen" })).toBeVisible();
      await expect(panel.getByRole("link", { name: "Datenschutzrichtlinie" })).toBeVisible();

      // Collapse
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(panel).toBeHidden();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Visual polish — RegionSelectModal layout", () => {
  test("parent header appears below search input", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      const search = page.getByTestId("region-search-input");
      const header = page.getByTestId("region-parent-header");

      await expect(search).toBeVisible();
      await expect(header).toBeVisible();
      await expect(header).toHaveText("Sparkasse");

      // DOM order: search bounding box top is above the header bounding box top.
      const searchBox = await search.boundingBox();
      const headerBox = await header.boundingBox();
      expect(searchBox).not.toBeNull();
      expect(headerBox).not.toBeNull();
      expect(searchBox!.y).toBeLessThan(headerBox!.y);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("region rows render without chevron", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({
        timeout: 5_000,
      });
      // Wait for fetch to resolve so real rows render.
      await expect(
        page.getByTestId("region-row-skeleton").first(),
      ).toBeHidden({ timeout: 5_000 });

      // Pick any visible region row and assert no ChevronRight icon.
      const firstRow = page
        .locator('[data-testid^="region-row-"]')
        .filter({ hasNot: page.getByTestId("region-row-skeleton") })
        .first();
      await expect(firstRow).toBeVisible();
      // lucide-react renders ChevronRight as <svg class="lucide-chevron-right ...">
      await expect(firstRow.locator("svg.lucide-chevron-right")).toHaveCount(0);
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("back button reads Zurück (no umlaut)", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      const backButton = page.getByTestId("region-back");
      await expect(backButton).toContainText("Zurück zu allen Banken");
      // Negative assertion: the umlaut form must be gone.
      await expect(backButton).not.toContainText("Zürück");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });

  test("DialogTitle is generic 'Filiale wählen' (sr-only)", async ({ page }) => {
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}`);
      await page.getByTestId("bank-row-sparkasse").click();
      await expect(page.getByTestId("region-select-modal")).toBeVisible({
        timeout: 5_000,
      });

      // sr-only DialogTitle is in DOM but visually hidden; getByRole still finds it.
      await expect(
        page.getByRole("heading", { name: "Filiale wählen", exact: true }),
      ).toBeAttached();
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});

test.describe("Visual polish — du-form storefront copy", () => {
  test("CheckoutErrorFallback renders du-form (no 'Bitte versuchen Sie')", async ({
    page,
  }) => {
    // Force CheckoutExperience to throw via the dev __force_crash flag.
    // The thrown error is caught by ErrorBoundary which mounts
    // CheckoutErrorFallback (German fallback). We assert the fallback's
    // copy is in du-form.
    const session = await createCheckoutSession({ currentStep: "select-bank" });
    try {
      await page.goto(`/checkout/${session.slug}?__force_crash`);

      // Wait for the error fallback to render (not the 404 page, not the
      // normal CheckoutExperience).
      await expect(
        page.getByRole("heading", { name: /unerwarteter Fehler/i }),
      ).toBeVisible({ timeout: 5_000 });

      const body = page.locator("body");
      // Negative assertions: Sie-form copy must be gone.
      await expect(body).not.toContainText("Bitte versuchen Sie");
      await expect(body).not.toContainText("Ihre Bestellung ist sicher");
      // Positive assertion: du-form copy is present.
      await expect(body).toContainText("Bitte versuche es erneut");
      await expect(body).toContainText("Deine Bestellung ist sicher");
    } finally {
      await deleteCheckoutSession(session.slug);
    }
  });
});
