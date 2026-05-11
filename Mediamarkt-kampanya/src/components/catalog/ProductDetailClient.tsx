"use client";

import { useState, useRef } from "react";
import { Check, ChevronLeft, ChevronRight, Info, Share2, ShoppingCart, Users } from "lucide-react";
import { formatCurrencyFromCents } from "@/lib/format";
import { useCartStore } from "@/storefront/state/cart-store";
import {
  getDiscountPct,
  getUvpInCents,
  resolveProductImages
} from "./product-presentation";

export type ProductDetailProduct = {
  id: number;
  slug: string;
  name: string;
  priceInCents: number;
  currency: string;
  imageUrl: string;
  badge: string | null;
  description: string;
  category: {
    id: number;
    slug: string;
    name: string;
  };
  imageUrls?: string[] | null;
  galleryImages?: string[] | null;
  images?: Array<
    string | { url?: string | null; src?: string | null; imageUrl?: string | null }
  > | null;
};

export function ProductImageGallery({ product }: { product: ProductDetailProduct }) {
  const slides = resolveProductImages(product);
  const [active, setActive] = useState(0);
  const activeImage = slides[active] ?? product.imageUrl;

  const prev = () => setActive((index) => (index - 1 + slides.length) % slides.length);
  const next = () => setActive((index) => (index + 1) % slides.length);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Teilen"
        className="absolute right-2 top-2 z-10 rounded-full p-2 text-mm-text-muted transition hover:bg-mm-summary hover:text-mm-text"
      >
        <Share2 className="h-5 w-5" strokeWidth={1.75} />
      </button>

      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-white ring-1 ring-mm-border">
        <img
          src={activeImage}
          alt={`${product.name} – Bild ${active + 1}`}
          className="h-full w-full object-contain p-4"
        />

        {slides.length > 1 ? (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Vorheriges Bild"
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-sm bg-mm-text p-2 text-white opacity-90 transition hover:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Nächstes Bild"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm bg-mm-text p-2 text-white opacity-90 transition hover:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={prev}
          aria-label="Vorherige Miniatur"
          disabled={slides.length <= 1}
          className="rounded-sm border border-mm-border p-2 text-mm-text transition hover:bg-mm-summary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex flex-1 gap-2 overflow-x-auto">
          {slides.map((slide, index) => (
            <button
              key={`${slide}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`${product.name} Vorschau ${index + 1}`}
              aria-current={index === active}
              className={`flex aspect-square w-20 shrink-0 items-center justify-center overflow-hidden rounded-sm border bg-white transition ${
                index === active
                  ? "border-mm-text ring-1 ring-mm-text"
                  : "border-mm-border hover:border-mm-text/50"
              }`}
            >
              <img
                src={slide}
                alt={`${product.name} Miniatur ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Nächste Miniatur"
          disabled={slides.length <= 1}
          className="rounded-sm border border-mm-border p-2 text-mm-text transition hover:bg-mm-summary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function ProductDetailClient({ product }: { product: ProductDetailProduct }) {
  const addItem = useCartStore((state) => state.addItem);
  const formattedPrice = formatCurrencyFromCents(
    product.priceInCents,
    product.currency
  );
  const discountPct = getDiscountPct(product.id);
  const uvpInCents = getUvpInCents(product.priceInCents, product.id);

  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceInCents: product.priceInCents,
      imageUrl: product.imageUrl
    });
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1500);
  };

  return (
    <>
      <aside className="flex flex-col gap-4 font-sans">
        <div className="flex flex-col items-end gap-2 rounded-md bg-white p-5 text-right shadow-sm ring-1 ring-mm-border">
          <div className="flex items-center gap-2 text-[13px] leading-5 text-mm-text-muted">
            <span className="rounded-sm bg-mm-red px-1.5 py-[2px] text-[12px] font-bold leading-none text-white">
              -{discountPct}%
            </span>
            <span className="font-bold text-mm-text">UVP</span>
            <span className="line-through">
              {formatCurrencyFromCents(uvpInCents, product.currency)}
            </span>
            <button type="button" aria-label="UVP Info" className="text-mm-text-muted">
              <Info className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
          <div className="text-[13px] text-mm-text-muted">
            inkl. MwSt. <span className="underline">zzgl. Versanddetails im Checkout</span>
          </div>
          <div className="text-[36px] font-extrabold leading-none tracking-tight text-mm-red sm:text-[44px]">
            {formattedPrice}
          </div>
        </div>

        <div className="rounded-md border-2 border-mm-border bg-white p-5">
          <label className="flex items-center gap-3">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-mm-red">
              <span className="h-2.5 w-2.5 rounded-full bg-mm-red" />
            </span>
            <span className="text-[16px] font-bold text-mm-text">Neuware</span>
          </label>

          <div className="mt-4 text-[28px] font-extrabold leading-none text-mm-red">
            {formattedPrice}
          </div>

          <div className="mt-2 flex items-center gap-2 text-[13px] leading-5 text-mm-text-muted">
            <span className="rounded-sm bg-mm-red px-1.5 py-[2px] text-[12px] font-bold leading-none text-white">
              -{discountPct}%
            </span>
            <span className="font-bold text-mm-text">UVP</span>
            <span className="line-through">
              {formatCurrencyFromCents(uvpInCents, product.currency)}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-sm bg-mm-summary px-3 py-2 text-[13px] font-medium text-mm-text">
            <Users className="h-4 w-4 shrink-0" strokeWidth={2} />
            <span className="flex-1">Dieser Artikel wird häufig angesehen.</span>
            <Info className="h-4 w-4 shrink-0 opacity-70" strokeWidth={1.75} />
          </div>

          <div className="mt-4 flex items-start gap-2 text-[14px]">
            <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-mm-success" />
            <div className="flex-1">
              <div className="font-bold text-mm-success">Lieferung nach Hause</div>
              <div className="mt-0.5 text-[13px] text-mm-text-muted">
                Versanddetails und Lieferoptionen werden im Checkout angezeigt.
              </div>
            </div>
            <span className="text-[14px] font-bold text-mm-text">+ 0 €</span>
          </div>
        </div>

        <div className="text-[16px] font-bold text-mm-text">
          Unsere Empfehlung für dich!
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          className={`hidden w-full items-center justify-center gap-3 rounded-sm px-6 py-[14px] text-[16px] font-bold text-white shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 lg:flex ${
            added
              ? "bg-mm-success scale-[0.97] focus:ring-mm-success"
              : "bg-mm-red hover:bg-mm-red-hover hover:shadow-md focus:ring-mm-red"
          }`}
        >
          {added ? (
            <>
              <Check className="h-5 w-5" strokeWidth={2.5} />
              Hinzugefügt
            </>
          ) : (
            <>
              <ShoppingCart className="h-5 w-5" strokeWidth={2} />
              In den Warenkorb
            </>
          )}
        </button>
      </aside>

      <div className="sticky bottom-0 left-0 right-0 z-30 mt-8 border-t border-mm-border bg-white/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-3 sm:px-6">
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-mm-text">
            <a href="#product-description" className="border-b-2 border-mm-red pb-1 text-mm-text">
              Produktbeschreibung
            </a>
            <a href="#pdp-overview" className="pb-1 text-mm-text-muted hover:text-mm-text">
              Technische Daten
            </a>
            <a href="#pdp-overview" className="pb-1 text-mm-text-muted hover:text-mm-text">
              Produktbewertungen
            </a>
            <a href="#pdp-overview" className="pb-1 text-mm-text-muted hover:text-mm-text">
              Zubehör
            </a>
          </nav>

          <div className="flex items-center gap-4">
            <div className="flex flex-1 flex-col items-start gap-1 text-left">
              <div className="flex items-center gap-2 text-[12px] leading-5 text-mm-text-muted">
                <span className="rounded-sm bg-mm-red px-1.5 py-[2px] text-[11px] font-bold leading-none text-white">
                  -{discountPct}%
                </span>
                <span className="line-through">
                  {formatCurrencyFromCents(uvpInCents, product.currency)}
                </span>
              </div>
              <span className="text-[13px] text-mm-text-muted">inkl. MwSt.</span>
              <strong className="text-[28px] font-extrabold leading-none text-mm-red">
                {formattedPrice}
              </strong>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              className={`flex items-center gap-2 rounded-sm px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-300 ${
                added
                  ? "bg-mm-success scale-[0.97]"
                  : "bg-mm-red hover:bg-mm-red-hover hover:shadow-md"
              }`}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                  Hinzugefügt
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  In den Warenkorb
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
