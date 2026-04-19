import { Minus, Plus, Trash2, Info, Eye } from "lucide-react";
import { formatCurrencyFromCents } from "@/lib/format";

export interface CartProduct {
  productId: number;
  name: string;
  imageUrl: string;
  priceInCents: number;
  quantity: number;
  // Extra fields for design matches
  oldPriceInCents?: number;
  discountPercent?: number;
  popular?: boolean;
  delivery?: string;
}

interface CartItemProps {
  product: CartProduct;
  onIncrease: (id: number) => void;
  onDecrease: (id: number) => void;
  onRemove: (id: number) => void;
}

export const CartItem = ({ product, onIncrease, onDecrease, onRemove }: CartItemProps) => {
  return (
    <div className="border border-mm-border rounded-sm bg-card overflow-hidden">
      <div className="p-3 sm:p-4 flex gap-3 sm:gap-4">
        {/* Image */}
        <div className="flex-shrink-0 w-20 sm:w-28 flex items-start justify-center">
          <img
            src={product.imageUrl}
            alt={product.name}
            width={112}
            height={112}
            loading="lazy"
            className="w-full h-auto object-contain max-h-32"
          />
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-[13px] sm:text-sm font-bold text-mm-text leading-snug">
              {product.name}
            </h3>
            <button
              type="button"
              onClick={() => onRemove(product.productId)}
              aria-label="Artikel entfernen"
              className="text-mm-text-muted hover:text-mm-red transition-colors flex-shrink-0"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Price block */}
          <div className="mt-2 flex items-center gap-1.5 flex-wrap">
            {product.discountPercent && (
              <span className="bg-mm-red text-mm-red-foreground text-[11px] font-bold px-1.5 py-0.5 rounded-sm">
                -{product.discountPercent}%
              </span>
            )}
            {product.oldPriceInCents && (
              <span className="text-xs text-mm-text-muted line-through">
                {formatCurrencyFromCents(product.oldPriceInCents)}
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="text-xl sm:text-[22px] font-bold text-mm-red leading-none tracking-tight">
              {formatCurrencyFromCents(product.priceInCents)}
            </span>
          </div>

          {/* Popular badge */}
          {product.popular && (
            <div className="mt-2 flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 bg-mm-badge-bg text-mm-badge-fg text-[11px] font-semibold px-1.5 py-0.5 rounded-sm">
                <Eye className="w-3 h-3" strokeWidth={2} />
                Dieser Artikel wird häufig angesehen
              </span>
              <Info className="w-3.5 h-3.5 text-mm-text-muted" strokeWidth={1.75} />
            </div>
          )}

          {/* Delivery */}
          <div className="mt-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-mm-success inline-block" />
            <span className="text-xs font-semibold text-mm-text">{product.delivery || "Lieferung nach Hause"}</span>
          </div>

          {/* Qty selector */}
          <div className="mt-3 inline-flex items-center border border-mm-border rounded-sm">
            <button
              type="button"
              onClick={() => onDecrease(product.productId)}
              aria-label="Menge verringern"
              className="px-2.5 py-1.5 hover:bg-muted transition-colors"
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
            <span className="px-3 py-1.5 text-xs font-medium min-w-[2rem] text-center">
              {product.quantity}
            </span>
            <button
              type="button"
              onClick={() => onIncrease(product.productId)}
              aria-label="Menge erhöhen"
              className="px-2.5 py-1.5 hover:bg-muted transition-colors"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>

      {/* Passendes Zubehör footer */}
      <div className="bg-muted px-3 sm:px-4 py-2.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-mm-text">Passendes Zubehör</span>
        <div className="w-8 h-8 bg-card border border-mm-border rounded-sm flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="w-5 h-5 text-mm-text"
            fill="currentColor"
            aria-hidden
          >
            <path d="M12 3a8 8 0 0 0-8 8v3a2 2 0 0 0 2 2h.5l.6 2.4A2 2 0 0 0 9.04 20h5.92a2 2 0 0 0 1.94-1.6L17.5 16h.5a2 2 0 0 0 2-2v-3a8 8 0 0 0-8-8Zm-4.5 9a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm4.5 0a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Z" />
          </svg>
        </div>
      </div>
    </div>
  );
};
