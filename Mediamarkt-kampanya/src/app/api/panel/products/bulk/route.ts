import { NextRequest, NextResponse } from "next/server";
import { bulkSetActive, bulkHardDelete } from "@/core/catalog/product-admin-service";
import { parseBulkProductBody } from "@/core/catalog/product-admin-validation";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rawBody = await req.json().catch(() => null);
  if (!rawBody) {
    return NextResponse.json({ error: "Geçersiz toplu işlem verisi" }, { status: 400 });
  }

  const parsed = parseBulkProductBody(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Geçersiz toplu işlem verisi", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { action, ids } = parsed.data;

  try {
    let affected: number;
    if (action === "activate") {
      affected = await bulkSetActive(ids, true);
    } else if (action === "deactivate") {
      affected = await bulkSetActive(ids, false);
    } else {
      affected = await bulkHardDelete(ids);
    }
    return NextResponse.json({ action, affected }, { status: 200 });
  } catch (err) {
    logger.error("panel.products.bulk.failed", err, { action, count: ids.length });
    return NextResponse.json({ error: "Toplu işlem başarısız" }, { status: 500 });
  }
}
