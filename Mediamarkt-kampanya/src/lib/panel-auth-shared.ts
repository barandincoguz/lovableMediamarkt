export const PANEL_COOKIE_NAME = "panel-demo-auth";
export const PANEL_COOKIE_VALUE = "authorized";

export function getPanelPassword() {
  return process.env.PANEL_PASSWORD || "changeme-demo-password";
}
