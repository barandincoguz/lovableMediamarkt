import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toSessionView } from "@/core/workflow/session-view";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } },
) {
  const session = await prisma.checkoutSession.findUnique({
    where: { slug: params.slug },
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  return NextResponse.json(toSessionView(session));
}
export async function DELETE(
  request: Request,
  { params }: { params: { slug: string } },
) {
  try {
    // Prisma ile oturumu veritabanından siliyoruz
    await prisma.checkoutSession.delete({
      where: { slug: params.slug },
    });

    return NextResponse.json({ success: true, message: "Oturum silindi" });
  } catch (error) {
    console.error("Silme hatası:", error);
    return NextResponse.json(
      { error: "Oturum silinirken bir hata oluştu." },
      { status: 500 },
    );
  }
}
