type ProductImageLike =
  | string
  | {
      url?: string | null;
      src?: string | null;
      imageUrl?: string | null;
    };

type ProductWithPresentation = {
  id: number;
  imageUrl: string;
  imageUrls?: string[] | null;
  galleryImages?: string[] | null;
  images?: ProductImageLike[] | null;
};

function seeded(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

export function getRating(id: number): number {
  return Math.floor(seeded(id) * 5) / 4 + 4;
}

export function getReviewCount(id: number): number {
  return Math.floor(seeded(id * 17 + 3) * 950) + 50;
}

export function getDiscountPct(id: number): number {
  return Math.floor(seeded(id * 3 + 11) * 26) + 10;
}

export function getUvpInCents(priceInCents: number, id: number): number {
  const pct = getDiscountPct(id);
  return Math.round(priceInCents / (1 - pct / 100) / 100) * 100;
}

function toImageUrl(image: ProductImageLike): string | null {
  if (typeof image === "string") {
    return image;
  }

  return image.url || image.src || image.imageUrl || null;
}

export function resolveProductImages(product: ProductWithPresentation): string[] {
  const candidates = [
    ...(product.imageUrls ?? []),
    ...(product.galleryImages ?? []),
    ...((product.images ?? []).map(toImageUrl).filter(Boolean) as string[]),
    product.imageUrl
  ];

  return Array.from(new Set(candidates.filter(Boolean)));
}
