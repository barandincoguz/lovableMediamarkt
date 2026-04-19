"use client";

import Link from "next/link";
import type { ProductCard } from "@/contracts/catalog";
import { useCartStore } from "@/storefront/state/cart-store";
import { ProductCardTw } from "@/components/catalog/ProductCardTw";

export function ProductRail({
  products,
  title = "Top-Angebote",
}: {
  products: ProductCard[];
  title?: string;
}) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold">{title}</h2>
          <Link
            href="/checkout"
            className="text-sm font-bold text-[hsl(var(--primary))] hover:underline"
          >
            Zur Kasse
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCardTw
              key={product.id}
              product={product}
              onAddToCart={() =>
                addItem({
                  productId: product.id,
                  slug: product.slug,
                  name: product.name,
                  priceInCents: product.priceInCents,
                  imageUrl: product.imageUrl,
                })
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
