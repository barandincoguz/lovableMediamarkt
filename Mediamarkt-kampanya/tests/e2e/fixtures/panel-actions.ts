import type { Locator, Page } from "@playwright/test";
import { PANEL_TR } from "./selectors";

// All helpers operate on the panel page in its current state.
// They locate the SessionRow whose visible text contains the given slug
// and chain off it to avoid clicking the wrong row when multiple sessions exist.

export function locateSessionRow(panel: Page, slug: string): Locator {
  return panel.locator("li").filter({ hasText: slug });
}

export async function clickApprove(panel: Page, slug: string): Promise<void> {
  const row = locateSessionRow(panel, slug);
  await row.getByRole("button", { name: PANEL_TR.cmd.approve }).click();
}

export async function clickReject(panel: Page, slug: string): Promise<void> {
  const row = locateSessionRow(panel, slug);
  await row.getByRole("button", { name: PANEL_TR.cmd.reject }).click();
}

export async function clickRetry(panel: Page, slug: string): Promise<void> {
  const row = locateSessionRow(panel, slug);
  await row.getByRole("button", { name: PANEL_TR.cmd.retry }).click();
}

export async function clickReset(panel: Page, slug: string): Promise<void> {
  const row = locateSessionRow(panel, slug);
  await row.getByRole("button", { name: PANEL_TR.cmd.reset }).click();
}

export async function clickWaitOption(
  panel: Page,
  slug: string,
  optionLabel: string,
): Promise<void> {
  const row = locateSessionRow(panel, slug);
  await row.getByRole("button", { name: PANEL_TR.cmd.waitDropdownTrigger }).click();
  // The dropdown options render in an absolutely-positioned panel that's
  // anchored to the row; using `panel.getByText` is safer than chaining off
  // the row locator because the dropdown DOM may escape the row's bounds.
  await panel.getByText(optionLabel, { exact: true }).click();
}

export async function sendOperatorMessage(
  panel: Page,
  slug: string,
  message: string,
): Promise<void> {
  const row = locateSessionRow(panel, slug);
  // Toggle the message accordion open via the title-attribute button.
  await row.locator(`button[title="${PANEL_TR.cmd.operatorMessageToggle}"]`).click();
  // The accordion exposes a textarea + a send button — both within the row.
  await row.locator("textarea").fill(message);
  // The send button is the trailing icon button in the message footer.
  // Anchor on its accessible label "Gönder" if present; fall back to the
  // last button inside the message accordion.
  const sendButton = row.getByRole("button", { name: /Gönder|Send/i }).last();
  await sendButton.click();
}
