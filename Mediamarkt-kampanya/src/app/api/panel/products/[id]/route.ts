import { NextRequest, NextResponse } from "next/server";
import {
  getProductById,
  updateProduct,
  softDeleteProduct,
  hardDeleteProduct,
} from "@/core/catalog/product-admin-service";
import {
  parseProductId,
  parseUpdateProductBody,
} from "@/core/catalog/product-admin-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const parsedId = parseProductId(params.id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Geçersiz ürün kimliği" }, { status: 400 });
  }

  const product = await getProductById(parsedId.data);
  if (!product) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  return NextResponse.json(product);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const parsedId = parseProductId(params.id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Geçersiz ürün kimliği" }, { status: 400 });
  }

  const rawBody = await req.json().catch(() => null);
  if (!rawBody) {
    return NextResponse.json({ error: "Invalid product payload" }, { status: 400 });
  }

  const parsed = parseUpdateProductBody(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const result = await updateProduct(parsedId.data, parsed.data);

  if (!result.ok) {
    if (result.reason === "not-found") {
      return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
    }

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

  return NextResponse.json(result.product);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const parsedId = parseProductId(params.id);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Geçersiz ürün kimliği" }, { status: 400 });
  }

  const hard = new URL(req.url).searchParams.get("hard") === "true";
  const result = hard
    ? await hardDeleteProduct(parsedId.data)
    : await softDeleteProduct(parsedId.data);

  if (!result.ok) {
    return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
