"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Recycle } from "lucide-react";

import { createCheckoutSession } from "@/storefront/api";
import { useCartStore } from "@/storefront/state/cart-store";
import { CartItem } from "@/components/checkout/lovable/CartItem";
import { OrderSummary } from "@/components/checkout/lovable/OrderSummary";
import { EmptyCart } from "@/components/checkout/lovable/EmptyCart";

// ── Seeded helpers (to maintain UI consistency) ──────────────────────────────
function seeded(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}
function discountPct(id: number) { return Math.floor(seeded(id * 3 + 11) * 26) + 10; }
function uvpCents(price: number, id: number) {
  return Math.round(price / (1 - discountPct(id) / 100) / 100) * 100;
}

// ── Component ─────────────────────────────────────────────────────────────────
export function CheckoutLauncher() {
  const router = useRouter();
  const items        = useCartStore((s) => s.items);
  const increaseItem = useCartStore((s) => s.increaseItem);
  const decreaseItem = useCartStore((s) => s.decreaseItem);
  const removeItem   = useCartStore((s) => s.removeItem);
  const addItem      = useCartStore((s) => s.addItem);

  const subtotal  = items.reduce((s, i) => s + i.priceInCents * i.quantity, 0);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const shipping  = subtotal >= 5900 ? 0 : 499;
  const grandTotal = subtotal + shipping;

  const createSession = useMutation({
    mutationFn: createCheckoutSession,
    onSuccess: (session) => router.push(`/checkout/${session.slug}`),
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Bestellung konnte nicht vorbereitet werden."),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    createSession.mutate({
      cartItems: items,
      customerSnapshot: {},
      selectedPaymentMethod: "Kreditkarte",
    });
  };

  // ── Empty state ─────────────────────────────────────────────────────────────
  if (!items.length) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
        <EmptyCart
          onAddSample={(p) =>
            addItem({
              productId: p.productId,
              slug: `sample-${p.productId}`,
              name: p.name,
              priceInCents: p.priceInCents,
              imageUrl: p.imageUrl,
            })
          }
        />
      </div>
    );
  }

  // ── Main layout ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-mm-page">
      <form onSubmit={handleSubmit}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
          <div className="mb-6">
            <h1 className="text-3xl sm:text-[34px] font-bold text-mm-text">Warenkorb</h1>
            <p className="mt-1 text-sm text-mm-text-muted">
              Produkte im Warenkorb werden nicht reserviert
            </p>
          </div>

          <div className="grid lg:grid-cols-[1fr_400px] gap-6 lg:gap-8 items-start">
            {/* Left column — cart items only */}
            <div className="space-y-6 min-w-0">
              <div className="space-y-4">
                {items.map((item) => (
                  <CartItem
                    key={item.productId}
                    product={{
                      ...item,
                      oldPriceInCents: uvpCents(item.priceInCents, item.productId as number),
                      discountPercent: discountPct(item.productId as number),
                      popular: true,
                    }}
                    onIncrease={increaseItem}
                    onDecrease={decreaseItem}
                    onRemove={removeItem}
                  />
                ))}
              </div>

              <a
                href="#"
                className="inline-flex items-center gap-2 text-sm text-mm-text underline underline-offset-2 hover:text-mm-red transition-colors"
              >
                <Recycle className="w-4 h-4" strokeWidth={1.75} />
                Entsorgungshinweise (Altgeräte, Batterien, usw.)
              </a>
            </div>

            {/* Right column — order summary + proceed */}
            <div className="lg:sticky lg:top-6">
              <OrderSummary
                subtotal={subtotal}
                itemCount={itemCount}
                shipping={shipping}
                grandTotal={grandTotal}
                isPending={createSession.isPending}
                actionLabel={createSession.isPending ? "Wird vorbereitet…" : "Zur Kasse"}
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
