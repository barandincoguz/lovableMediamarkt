"use client";

import Image from "next/image";
import Link from "next/link";
import type { ProductCard } from "@/contracts/catalog";
import { formatCurrencyFromCents } from "@/lib/format";
import { useCartStore } from "@/storefront/state/cart-store";
import Card from "@/components/Card";
import styles from "./ProductRail.module.scss";

export function ProductRail({
  products,
  title = "Top-Angebote"
}: {
  products: ProductCard[];
  title?: string;
}) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2>{title}</h2>
        <Link href="/cart">Zum Warenkorb</Link>
      </div>
      <div className={styles.grid}>
        {products.map((product) => (
          <Card key={product.id}>
            <article className={styles.card}>
              <Link href={`/products/${product.slug}`} className={styles.imageWrap}>
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  width={280}
                  height={190}
                />
              </Link>
              <div className={styles.body}>
                {product.badge ? <span className={styles.badge}>{product.badge}</span> : null}
                <Link href={`/products/${product.slug}`} className={styles.title}>
                  {product.name}
                </Link>
                <p className={styles.category}>{product.category.name}</p>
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
              </div>
            </article>
          </Card>
        ))}
      </div>
    </section>
  );
}
