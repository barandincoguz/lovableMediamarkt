import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toSessionView } from "@/core/workflow/session-view";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const sessions = await prisma.checkoutSession.findMany({
    orderBy: { updatedAt: "desc" },
    take: 20
  });

  return NextResponse.json(sessions.map(toSessionView));
}
