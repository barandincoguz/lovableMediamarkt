export interface CategoryCard {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string;
}

export interface ProductCard {
  id: number;
  slug: string;
  sku: string;
  name: string;
  description: string;
  imageUrl: string;
  galleryImages?: string[];
  priceInCents: number;
  currency: string;
  badge: string | null;
  category: {
    id: number;
    slug: string;
    name: string;
  };
}
