import { NextResponse } from "next/server";
import { PANEL_COOKIE_NAME } from "@/lib/panel-auth-shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(PANEL_COOKIE_NAME, "", {
    httpOnly: true,
    expires: new Date(0),
    path: "/"
  });
  return response;
}
