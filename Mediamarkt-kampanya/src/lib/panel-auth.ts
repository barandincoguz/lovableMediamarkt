import { cookies } from "next/headers";
import { PANEL_COOKIE_NAME, PANEL_COOKIE_VALUE } from "@/lib/panel-auth-shared";

export async function isPanelAuthorized() {
  return cookies().get(PANEL_COOKIE_NAME)?.value === PANEL_COOKIE_VALUE;
}
