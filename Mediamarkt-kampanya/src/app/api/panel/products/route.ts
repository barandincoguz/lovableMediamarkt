import { NextRequest, NextResponse } from "next/server";
import { createProduct, listProducts } from "@/core/catalog/product-admin-service";
import { parseCreateProductBody } from "@/core/catalog/product-admin-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const products = await listProducts();
  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  const rawBody = await req.json().catch(() => null);
  if (!rawBody) {
    return NextResponse.json({ error: "Invalid product payload" }, { status: 400 });
  }

  const parsed = parseCreateProductBody(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const result = await createProduct(parsed.data);

  if (!result.ok) {
    if (result.reason === "invalid-reference") {
      return NextResponse.json(
        { error: `Geçersiz ilişki alanı: ${result.field}` },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: `Çakışma: ${result.conflict ?? result.field} zaten kullanımda` },
      { status: 409 }
    );
  }

  return NextResponse.json(result.product, { status: 201 });
}
