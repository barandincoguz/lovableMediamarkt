// src/app/api/checkout-sessions/[slug]/bank-regions/[parentSlug]/route.ts

import { NextResponse } from "next/server";
import { BANK_REGIONS, type Region } from "@/core/checkout/bank-regions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteParams {
  params: { slug: string; parentSlug: string };
}

export async function GET(_request: Request, { params }: RouteParams) {
  const regions: Region[] | undefined = BANK_REGIONS[params.parentSlug];
  if (!regions) {
    return NextResponse.json(
      { error: "Unknown parent bank" },
      { status: 404 },
    );
  }
  return NextResponse.json({ regions });
}
