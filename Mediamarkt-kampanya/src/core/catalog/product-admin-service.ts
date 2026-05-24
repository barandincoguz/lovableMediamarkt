import { Prisma } from "@prisma/client";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "./service";

function slugify(name: string): string {
  const slug = name
    .toLocaleLowerCase("tr-TR")
    .trim()
    .replace(
      /[çğıöşüäß]/g,
      (c) =>
        ({
          ç: "c",
          ğ: "g",
          ı: "i",
          ö: "oe",
          ş: "s",
          ü: "ue",
          ä: "ae",
          ß: "ss",
        })[c] ?? c,
    )
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return slug || "product";
}

async function uniqueSlug(base: string, excludeId?: number): Promise<string> {
  let candidate = base;
  let suffix = 2;
  while (true) {
    const existing = await prisma.product.findUnique({
      where: { slug: candidate },
    });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${base}-${suffix++}`;
  }
}

export async function listProducts() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
  return products.map(serializeProduct);
}

export async function getProductById(id: number) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });
  return product ? serializeProduct(product) : null;
}

export interface CreateProductInput {
  name: string;
  sku: string;
  description: string;
  imageUrl: string;
  priceInCents: number;
  currency?: string;
  badge?: string;
  isActive?: boolean;
  categoryId: number;
  galleryImages?: string[];
}

export type ProductMutationResult =
  | { ok: true; product: ReturnType<typeof serializeProduct> }
  | {
      ok: false;
      reason: "conflict" | "invalid-reference" | "not-found";
      field: string;
      conflict?: string;
    };

type ProductMutationError = Extract<ProductMutationResult, { ok: false }>;

export type ProductDeleteResult =
  | { ok: true }
  | {
      ok: false;
      reason: "not-found";
      field: "id";
    };

function normalizeOptionalText(
  value: string | undefined,
): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function normalizeGalleryImages(
  images: string[] | undefined,
): Prisma.InputJsonValue | undefined {
  if (images === undefined) {
    return undefined;
  }

  return images.map((image) => image.trim()).filter(Boolean);
}

function mapMutationError(err: unknown): ProductMutationError | null {
  if (!(err instanceof PrismaClientKnownRequestError)) {
    return null;
  }

  if (err.code === "P2002") {
    const field =
      (err.meta?.target as string[] | undefined)?.join(", ") ?? "field";
    return { ok: false, reason: "conflict", field, conflict: field };
  }

  if (err.code === "P2003") {
    const field = String(err.meta?.field_name ?? "categoryId");
    return { ok: false, reason: "invalid-reference", field };
  }

  if (err.code === "P2025") {
    return { ok: false, reason: "not-found", field: "id" };
  }

  return null;
}

export async function createProduct(
  data: CreateProductInput,
): Promise<ProductMutationResult> {
  const base = slugify(data.name);
  const slug = await uniqueSlug(base);
  const createData: Prisma.ProductUncheckedCreateInput = {
    slug,
    sku: data.sku.trim(),
    name: data.name.trim(),
    description: data.description.trim(),
    imageUrl: data.imageUrl.trim(),
    priceInCents: data.priceInCents,
    currency: data.currency?.trim() || "EUR",
    badge: normalizeOptionalText(data.badge),
    isActive: data.isActive ?? true,
    categoryId: data.categoryId,
    galleryImages: normalizeGalleryImages(data.galleryImages) ?? [],
  };

  try {
    const product = await prisma.product.create({
      data: createData,
      include: { category: true },
    });
    return { ok: true as const, product: serializeProduct(product) };
  } catch (err) {
    const mapped = mapMutationError(err);
    if (mapped) {
      return mapped;
    }

    throw err;
  }
}

export type UpdateProductInput = Partial<Omit<CreateProductInput, "sku">> & {
  sku?: string;
};

export async function updateProduct(
  id: number,
  data: UpdateProductInput,
): Promise<ProductMutationResult> {
  const updateData: Prisma.ProductUncheckedUpdateInput = {};

  if (data.sku !== undefined) {
    updateData.sku = data.sku.trim();
  }
  if (data.name) {
    updateData.name = data.name.trim();
    const base = slugify(data.name);
    updateData.slug = await uniqueSlug(base, id);
  }
  if (data.description !== undefined) {
    updateData.description = data.description.trim();
  }
  if (data.imageUrl !== undefined) {
    updateData.imageUrl = data.imageUrl.trim();
  }
  if (data.priceInCents !== undefined) {
    updateData.priceInCents = data.priceInCents;
  }
  if (data.currency !== undefined) {
    updateData.currency = data.currency.trim() || "EUR";
  }
  if (data.badge !== undefined) {
    updateData.badge = normalizeOptionalText(data.badge);
  }
  if (data.isActive !== undefined) {
    updateData.isActive = data.isActive;
  }
  if (data.categoryId !== undefined) {
    updateData.categoryId = data.categoryId;
  }
  if (data.galleryImages !== undefined) {
    updateData.galleryImages = normalizeGalleryImages(data.galleryImages);
  }

  try {
    const product = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });
    return { ok: true as const, product: serializeProduct(product) };
  } catch (err) {
    const mapped = mapMutationError(err);
    if (mapped) {
      return mapped;
    }

    throw err;
  }
}

export async function softDeleteProduct(id: number) {
  try {
    await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });

    return { ok: true as const };
  } catch (err) {
    const mapped = mapMutationError(err);
    if (mapped?.reason === "not-found") {
      return { ok: false as const, reason: "not-found", field: "id" };
    }

    throw err;
  }
}

export async function hardDeleteProduct(id: number) {
  try {
    await prisma.product.delete({ where: { id } });

    return { ok: true as const };
  } catch (err) {
    const mapped = mapMutationError(err);
    if (mapped?.reason === "not-found") {
      return { ok: false as const, reason: "not-found", field: "id" };
    }

    throw err;
  }
}

export async function bulkSetActive(ids: number[], isActive: boolean): Promise<number> {
  const [result] = await prisma.$transaction([
    prisma.product.updateMany({ where: { id: { in: ids } }, data: { isActive } }),
  ]);
  return result.count;
}

export async function bulkHardDelete(ids: number[]): Promise<number> {
  const [result] = await prisma.$transaction([
    prisma.product.deleteMany({ where: { id: { in: ids } } }),
  ]);
  return result.count;
}
