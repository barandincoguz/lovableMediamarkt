import { expect, type Page } from "@playwright/test";

export async function expectChromeHidden(page: Page): Promise<void> {
  const overlay = page.getByTestId("bank-branded-login");
  await expect(overlay).toBeVisible();
  // Wait for any entry animation to settle before measuring geometry
  await page.waitForFunction(() => {
    const el = document.querySelector('[data-testid="bank-branded-login"]');
    if (!el) return false;
    const anims = el.getAnimations();
    return anims.every((a) => a.playState !== "running");
  }, { timeout: 3000 }).catch(() => {
    // Animations may not be present in all environments; proceed anyway
  });
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error("expectChromeHidden: viewportSize() returned null — set a viewport before calling.");
  }
  const box = await overlay.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBe(0);
  expect(box!.y).toBe(0);
  // Allow 1px tolerance for sub-pixel rounding
  expect(box!.width).toBeGreaterThanOrEqual(viewport.width - 1);
  expect(box!.height).toBeGreaterThanOrEqual(viewport.height - 1);
}
