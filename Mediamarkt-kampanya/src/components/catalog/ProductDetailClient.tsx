"use client";

import Link from "next/link";
import { formatCurrencyFromCents } from "@/lib/format";
import { useCartStore } from "@/storefront/state/cart-store";
import styles from "./ProductDetailClient.module.scss";

export function ProductDetailClient({
  product
}: {
  product: {
    id: number;
    slug: string;
    name: string;
    priceInCents: number;
    currency: string;
    imageUrl: string;
    badge: string | null;
  };
}) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <div className={styles.box}>
      {product.badge ? <span>{product.badge}</span> : null}
      <strong>{formatCurrencyFromCents(product.priceInCents, product.currency)}</strong>
      <button
        type="button"
        onClick={() =>
          addItem({
            productId: product.id,
            slug: product.slug,
            name: product.name,
            priceInCents: product.priceInCents,
            imageUrl: product.imageUrl
          })
        }
      >
        In den Warenkorb
      </button>
      <Link href="/cart" className={styles.secondary}>
        Zum Warenkorb
      </Link>
    </div>
  );
}
