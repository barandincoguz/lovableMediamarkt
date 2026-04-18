import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { toSessionView } from "@/core/workflow/session-view";
import { PANEL_COOKIE_NAME, PANEL_COOKIE_VALUE } from "@/lib/panel-auth-shared";
import { logger } from "@/lib/logger";
import { getIO } from "@/lib/socket-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } },
) {
  try {
    const session = await prisma.checkoutSession.findUnique({
      where: { slug: params.slug },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    return NextResponse.json(toSessionView(session));
  } catch (error) {
    logger.error("Failed to fetch checkout session", error, { slug: params.slug });
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { slug: string } },
) {
  try {
    const cookieStore = cookies();
    if (cookieStore.get(PANEL_COOKIE_NAME)?.value !== PANEL_COOKIE_VALUE) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Prisma ile oturumu veritabanından siliyoruz
    await prisma.checkoutSession.delete({
      where: { slug: params.slug },
    });

    const io = getIO();
    io?.to("panel-observer").emit("session-deleted", { slug: params.slug });

    logger.info("Checkout session deleted", { slug: params.slug });
    return NextResponse.json({ success: true, message: "Oturum silindi" });
  } catch (error) {
    logger.error("Failed to delete checkout session", error, { slug: params.slug });
    return NextResponse.json(
      { error: "Oturum silinirken bir hata oluştu." },
      { status: 500 },
    );
  }
}
