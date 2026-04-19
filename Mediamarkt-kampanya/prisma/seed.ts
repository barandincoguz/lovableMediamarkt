import { PrismaClient } from "@prisma/client";
import { categorySeed, productSeed } from "../src/core/catalog/seed-data";

const prisma = new PrismaClient();

async function main() {
  for (const category of categorySeed) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: category,
      create: category
    });
  }

  for (const product of productSeed) {
    const category = await prisma.category.findUniqueOrThrow({
      where: { slug: product.categorySlug }
    });

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        sku: product.sku,
        name: product.name,
        description: product.description,
        imageUrl: product.imageUrl,
        galleryImages: product.galleryImages as any,
        priceInCents: product.priceInCents,
        badge: product.badge,
        categoryId: category.id,
        currency: "EUR"
      },
      create: {
        slug: product.slug,
        sku: product.sku,
        name: product.name,
        description: product.description,
        imageUrl: product.imageUrl,
        galleryImages: product.galleryImages as any,
        priceInCents: product.priceInCents,
        badge: product.badge,
        categoryId: category.id,
        currency: "EUR"
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
