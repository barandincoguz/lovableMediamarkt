import { NextResponse } from "next/server";
import { z } from "zod";
import {
  PANEL_COOKIE_NAME,
  PANEL_COOKIE_VALUE,
  getPanelPassword
} from "@/lib/panel-auth-shared";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const loginSchema = z.object({
  password: z.string().min(1)
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json({ error: "Şifre gerekli" }, { status: 400 });
    }

    const parsed = loginSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json({ error: "Şifre gerekli" }, { status: 400 });
    }

    if (parsed.data.password !== getPanelPassword()) {
      logger.warn("Unauthorized panel login attempt");
      return NextResponse.json({ error: "Geçersiz şifre" }, { status: 401 });
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set(PANEL_COOKIE_NAME, PANEL_COOKIE_VALUE, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production"
    });

    logger.info("Panel login successful");
    return response;
  } catch (error) {
    logger.error("Failed to process panel login", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
