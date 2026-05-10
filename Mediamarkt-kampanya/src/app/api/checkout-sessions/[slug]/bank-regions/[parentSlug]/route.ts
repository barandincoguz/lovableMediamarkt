// src/app/api/checkout-sessions/[slug]/bank-regions/[parentSlug]/route.ts

import { NextResponse } from "next/server";
import { BANK_REGIONS, type Region } from "@/core/checkout/bank-regions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteParams {
  params: { slug: string; parentSlug: string };
}

export async function GET(_request: Request, { params }: RouteParams) {
  // Object.hasOwn defends against prototype lookup (e.g., __proto__, constructor)
  // returning a non-undefined value via the prototype chain. Array.isArray
  // confirms the value is the expected shape — defense against future bugs
  // if BANK_REGIONS values change.
  if (!Object.hasOwn(BANK_REGIONS, params.parentSlug)) {
    return NextResponse.json(
      { error: "Unknown parent bank" },
      { status: 404 },
    );
  }
  const regions = BANK_REGIONS[params.parentSlug];
  if (!Array.isArray(regions)) {
    return NextResponse.json(
      { error: "Unknown parent bank" },
      { status: 404 },
    );
  }
  return NextResponse.json({ regions });
}
