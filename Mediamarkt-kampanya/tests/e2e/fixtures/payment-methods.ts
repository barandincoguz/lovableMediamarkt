import type { Page } from "@playwright/test";

/**
 * Clicks the "Weiter zur Bank" submit button. Phase 1 has exactly one active
 * payment method (Direktüberweisung), pre-selected — no row click needed.
 */
export async function selectDirektueberweisung(page: Page): Promise<void> {
  await page.getByTestId("provider-submit").click();
}
