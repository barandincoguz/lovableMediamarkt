import { NextResponse } from "next/server";
import { z } from "zod";
import {
  PANEL_COOKIE_NAME,
  PANEL_COOKIE_VALUE,
  getPanelPassword
} from "@/lib/panel-auth-shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const loginSchema = z.object({
  password: z.string().min(1)
});

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json({ error: "Şifre gerekli" }, { status: 400 });
  }

  if (parsed.data.password !== getPanelPassword()) {
    return NextResponse.json({ error: "Geçersiz şifre" }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(PANEL_COOKIE_NAME, PANEL_COOKIE_VALUE, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production"
  });

  return response;
}
