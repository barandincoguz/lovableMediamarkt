import Link from "next/link";
import { Star } from "lucide-react";
import type { ProductCard as ProductCardData } from "@/contracts/catalog";
import { formatCurrencyFromCents } from "@/lib/format";

type Props = {
  product: ProductCardData;
  rating?: number;
  reviews?: number;
  uvpInCents?: number;
  discountLabel?: string;
};

export function ProductCardTw({
  product,
  rating = 4.5,
  reviews,
  uvpInCents,
  discountLabel
}: Props) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="product-card group"
      aria-label={product.name}
    >
      {/* Image */}
      <div className="aspect-square flex items-center justify-center mb-3 bg-white">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="max-h-full max-w-full object-contain"
          loading="lazy"
        />
      </div>

      {/* Rating */}
      <div className="flex items-center gap-1 mb-2 text-xs">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className="h-3.5 w-3.5"
            fill={i <= Math.round(rating) ? "hsl(var(--rating-star))" : "transparent"}
            stroke="hsl(var(--rating-star))"
            strokeWidth={1.5}
          />
        ))}
        {typeof reviews === "number" && (
          <span className="ml-1 text-muted-foreground">{reviews}</span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-sm font-semibold leading-tight line-clamp-2 mb-3 min-h-[2.5rem] group-hover:underline">
        {product.name}
      </h3>

      {/* Badge (from DB) */}
      {product.badge && (
        <div className="mb-2">
          <span className="tag-badge">{product.badge}</span>
        </div>
      )}

      {/* Price */}
      <div className="mt-auto">
        {uvpInCents && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            {discountLabel && <span className="discount-badge">{discountLabel}</span>}
            <span>
              UVP{" "}
              <span className="line-through">
                {formatCurrencyFromCents(uvpInCents, product.currency)}
              </span>
            </span>
          </div>
        )}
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
      </div>
    </Link>
  );
}

export default ProductCardTw;
