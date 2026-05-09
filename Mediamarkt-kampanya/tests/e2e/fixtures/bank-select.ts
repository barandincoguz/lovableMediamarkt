import type { Page } from "@playwright/test";

export async function clickBankInModal(page: Page, slug: string): Promise<void> {
  await page.getByTestId(`bank-row-${slug}`).click();
}

export async function cancelBankModal(page: Page): Promise<void> {
  await page.getByTestId("bank-select-close").click();
}

export async function searchBank(page: Page, query: string): Promise<void> {
  await page.getByTestId("bank-search-input").fill(query);
}
