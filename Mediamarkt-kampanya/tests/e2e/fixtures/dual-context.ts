import type { Browser, BrowserContext, Page } from "@playwright/test";

const PANEL_STORAGE_STATE = "playwright/.auth/panel.json";

export async function openPanelContext(
  browser: Browser,
): Promise<{ ctx: BrowserContext; page: Page }> {
  const ctx = await browser.newContext({ storageState: PANEL_STORAGE_STATE });
  const page = await ctx.newPage();
  return { ctx, page };
}

export async function openBuyerContext(
  browser: Browser,
): Promise<{ ctx: BrowserContext; page: Page }> {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  return { ctx, page };
}
