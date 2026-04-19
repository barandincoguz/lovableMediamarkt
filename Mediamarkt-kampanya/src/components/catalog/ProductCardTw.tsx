"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import type { ProductCard as ProductCardData } from "@/contracts/catalog";
import { formatCurrencyFromCents } from "@/lib/format";
import {
  getDiscountPct,
  getRating,
  getReviewCount,
  getUvpInCents
} from "./product-presentation";

type Props = {
  product: ProductCardData;
  onAddToCart?: () => void;
};

function PartialStar({ fill, uid, index }: { fill: number; uid: number; index: number }) {
  const pct = Math.round(Math.min(Math.max(fill, 0), 1) * 100);
  const gradId = `sg-${uid}-${index}`;
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset={`${pct}%`} stopColor="hsl(var(--rating-star))" />
          <stop offset={`${pct}%`} stopColor="hsl(var(--card))" />
        </linearGradient>
      </defs>
      <polygon
        points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
        fill={`url(#${gradId})`}
        stroke="hsl(var(--rating-star))"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StarRating({ rating, uid }: { rating: number; uid: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <PartialStar key={i} index={i} uid={uid} fill={rating - (i - 1)} />
      ))}
    </div>
  );
}

export function ProductCardTw({ product, onAddToCart }: Props) {
  const rating = getRating(product.id);
  const reviewCount = getReviewCount(product.id);
  const discountPct = getDiscountPct(product.id);
  const uvpInCents = getUvpInCents(product.priceInCents, product.id);

  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleAddToCart = () => {
    onAddToCart?.();
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className="product-card">
      {/* Image */}
      <Link href={`/products/${product.slug}`} tabIndex={-1}>
        <div className="aspect-square flex items-center justify-center mb-3 bg-white">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="max-h-full max-w-full object-contain"
            loading="lazy"
          />
        </div>
      </Link>

      {/* Rating */}
      <div className="flex items-center gap-1 mb-2 text-xs">
        <StarRating rating={rating} uid={product.id} />
        <span className="ml-1 text-muted-foreground">{reviewCount}</span>
      </div>

      {/* Title */}
      <Link href={`/products/${product.slug}`}>
        <h3 className="text-sm font-semibold leading-tight line-clamp-2 mb-3 min-h-[2.5rem] hover:underline">
          {product.name}
        </h3>
      </Link>

      {/* Price */}
      <div className="mt-auto">
        {/* Discount row — mirrors Lovable: [RED BADGE "-X%"]  UVP ~~€xxx~~ */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
          <span className="discount-badge">-{discountPct}%</span>
          <span>
            UVP{" "}
            <span className="line-through">
              {formatCurrencyFromCents(uvpInCents, product.currency)}
            </span>
          </span>
        </div>

        <div className="price-current">
          {formatCurrencyFromCents(product.priceInCents, product.currency)}
        </div>

        {/* Shipping info */}
        <ul className="mt-3 space-y-1.5 text-xs">
          <li className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[hsl(var(--success))]" />
            Lieferung nach Hause
          </li>
        </ul>

        {/* Cart button */}
        {onAddToCart && (
          <button
            type="button"
            onClick={handleAddToCart}
            className={`mt-3 w-full rounded-full px-4 py-2 text-sm font-bold text-white shadow-sm transition-all duration-300 cursor-pointer flex items-center justify-center gap-1.5 ${
              added
                ? "bg-mm-success scale-95"
                : "bg-mm-red hover:bg-mm-red-hover hover:shadow-md"
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" strokeWidth={2.5} />
                Hinzugefügt
              </>
            ) : (
              "In den Warenkorb"
            )}
          </button>
        )}
      </div>
    </article>
  );
}

export default ProductCardTw;
