import { NextResponse } from "next/server";
import { getHomepageCatalog } from "@/core/catalog/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const { categories, products } = await getHomepageCatalog();
  return NextResponse.json({ categories, products });
}
