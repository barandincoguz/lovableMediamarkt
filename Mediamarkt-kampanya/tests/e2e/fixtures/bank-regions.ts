import type { Page } from "@playwright/test";

export async function clickRegionInModal(page: Page, slug: string): Promise<void> {
  await page.getByTestId(`region-row-${slug}`).click();
}

export async function backToBanks(page: Page): Promise<void> {
  await page.getByTestId("region-back").click();
}

export async function searchRegion(page: Page, query: string): Promise<void> {
  await page.getByTestId("region-search-input").fill(query);
}
