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
  const box = await overlay.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x).toBeLessThan(2); // allow 1px sub-pixel rounding
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeLessThan(2);
  expect(box!.width).toBeGreaterThanOrEqual(375);
}
