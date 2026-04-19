"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Recycle } from "lucide-react";

import { createCheckoutSession } from "@/storefront/api";
import { useCartStore } from "@/storefront/state/cart-store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  const items       = useCartStore((s) => s.items);
  const increaseItem = useCartStore((s) => s.increaseItem);
  const decreaseItem = useCartStore((s) => s.decreaseItem);
  const removeItem   = useCartStore((s) => s.removeItem);

  const [customer, setCustomer] = useState({
    salutation: "Herr",
    firstName: "",
    lastName: "",
    street: "",
    houseNumber: "",
    postalCode: "",
    city: "",
    phone: "",
    email: "",
  });

  const set =
    (key: keyof typeof customer) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setCustomer((c) => ({ ...c, [key]: e.target.value }));

  const subtotal = items.reduce((s, i) => s + i.priceInCents * i.quantity, 0);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const shipping = subtotal >= 5900 ? 0 : 499;
  const grandTotal = subtotal + shipping;

  const createSession = useMutation({
    mutationFn: createCheckoutSession,
    onSuccess: (session) => router.push(`/checkout/${session.slug}`),
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Bestellung konnte nicht vorbereitet werden."),
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    createSession.mutate({
      cartItems: items,
      customerSnapshot: customer,
      selectedPaymentMethod: "Kreditkarte",
    });
  };

  const addItem = useCartStore((s) => s.addItem);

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
            {/* Left column */}
            <div className="space-y-6 min-w-0">
              {/* Cart Items */}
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

              {/* Personal data */}
              <Card className="rounded-sm border-mm-border shadow-none">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-mm-text tracking-tight">Persönliche Daten</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="salutation" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Anrede</Label>
                      <select
                        id="salutation"
                        value={customer.salutation}
                        onChange={set("salutation")}
                        required
                        className="flex h-10 w-full rounded-sm border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option>Herr</option>
                        <option>Frau</option>
                        <option>Keine Angabe</option>
                      </select>
                    </div>
                    <div />
                    <div className="space-y-1.5">
                      <Label htmlFor="firstName" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Vorname</Label>
                      <Input
                        id="firstName"
                        value={customer.firstName}
                        onChange={set("firstName")}
                        required
                        placeholder="Max"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="lastName" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Nachname</Label>
                      <Input
                        id="lastName"
                        value={customer.lastName}
                        onChange={set("lastName")}
                        required
                        placeholder="Mustermann"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Delivery address */}
              <Card className="rounded-sm border-mm-border shadow-none">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-mm-text tracking-tight">Lieferadresse</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-[3fr_1fr] gap-4 mb-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="street" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Straße</Label>
                      <Input
                        id="street"
                        value={customer.street}
                        onChange={set("street")}
                        required
                        placeholder="Musterstraße"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="houseNumber" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Nr.</Label>
                      <Input
                        id="houseNumber"
                        value={customer.houseNumber}
                        onChange={set("houseNumber")}
                        required
                        placeholder="12"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="postalCode" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">PLZ</Label>
                      <Input
                        id="postalCode"
                        value={customer.postalCode}
                        onChange={set("postalCode")}
                        required
                        placeholder="10115"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="city" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Ort</Label>
                      <Input
                        id="city"
                        value={customer.city}
                        onChange={set("city")}
                        required
                        placeholder="Berlin"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contact */}
              <Card className="rounded-sm border-mm-border shadow-none">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-mm-text tracking-tight">Kontakt</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="phone" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Telefonnummer</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={customer.phone}
                        onChange={set("phone")}
                        required
                        placeholder="+49 123 456789"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">E-Mail-Adresse</Label>
                      <Input
                        id="email"
                        type="email"
                        value={customer.email}
                        onChange={set("email")}
                        required
                        placeholder="max@beispiel.de"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right column */}
            <div className="lg:sticky lg:top-6">
              <OrderSummary
                subtotal={subtotal}
                itemCount={itemCount}
                shipping={shipping}
                grandTotal={grandTotal}
                isPending={createSession.isPending}
                actionLabel={createSession.isPending ? "Wird vorbereitet…" : "Zahlungspflichtig bestellen"}
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
