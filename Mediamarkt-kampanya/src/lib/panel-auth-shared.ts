export const PANEL_COOKIE_NAME = "panel-auth-v1";
export const PANEL_COOKIE_VALUE = "authorized";

export function getPanelPassword() {
  return process.env.PANEL_PASSWORD || "changeme-production-password";
}
