import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { BANKS } from "@/core/checkout/banks";
import { getRegionBySlug } from "@/core/checkout/bank-regions";
import {
  getCredentialsConfig,
  HEADER_COPY,
  TRUST_CARD,
} from "@/core/checkout/bank-credentials";
import { getBankBranding } from "@/core/checkout/bank-branding";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } },
) {
  const session = await prisma.checkoutSession.findUnique({
    where: { slug: params.slug },
  });
  if (!session) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const meta =
    (session.uiMeta as Record<string, unknown> | null) ?? {};
  const bankSlug = meta.selectedBank;
  if (
    typeof bankSlug !== "string" ||
    !BANKS.some((b) => b.slug === bankSlug)
  ) {
    return NextResponse.json(
      { error: "Bank not selected" },
      { status: 400 },
    );
  }
  const regionSlug =
    typeof meta.selectedBankRegion === "string"
      ? meta.selectedBankRegion
      : undefined;

  const config = getCredentialsConfig(bankSlug, regionSlug);

  // bankDisplayName: parent-scoped region lookup; fallback to bank name
  let bankDisplayName: string;
  if (regionSlug) {
    const region = getRegionBySlug(bankSlug, regionSlug);
    bankDisplayName =
      region?.name ??
      BANKS.find((b) => b.slug === bankSlug)?.name ??
      "Bank";
  } else {
    bankDisplayName =
      BANKS.find((b) => b.slug === bankSlug)?.name ?? "Bank";
  }

  return NextResponse.json({
    config,
    headerCopy: HEADER_COPY[config.headerVariant],
    trustCard: TRUST_CARD,
    bankDisplayName,
    branding: getBankBranding(bankSlug),
  });
}
