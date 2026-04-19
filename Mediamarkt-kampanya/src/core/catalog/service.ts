import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

function toGalleryImages(value: Prisma.JsonValue | null): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  return value.filter((item): item is string => typeof item === "string");
}

export function serializeProduct<
  T extends {
    galleryImages: Prisma.JsonValue | null;
    category: { id: number; slug: string; name: string };
  }
>(
  product: T
) {
  return {
    ...product,
    galleryImages: toGalleryImages(product.galleryImages)
  };
}

export async function getHomepageCatalog() {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" }
    }),
    prisma.product.findMany({
      where: { isActive: true },
      include: { category: true },
      take: 12,
      orderBy: { createdAt: "desc" }
    })
  ]);

  return { categories, products: products.map(serializeProduct) };
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true }
  });

  return product ? serializeProduct(product) : null;
}
