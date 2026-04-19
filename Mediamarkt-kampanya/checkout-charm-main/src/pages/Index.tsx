import { useState } from "react";
import { Recycle } from "lucide-react";
import { CartItem, CartProduct } from "@/components/checkout/CartItem";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { EmptyCart } from "@/components/checkout/EmptyCart";
import segwayImg from "@/assets/segway-scooter.png";

const defaultItems: CartProduct[] = [
  {
    id: "segway-zt3",
    name: "SEGWAY ZT3 Pro D E-Scooter (11 Zoll, Schwarz / Rot)",
    image: segwayImg,
    oldPrice: 849,
    price: 719,
    discountPercent: 15,
    popular: true,
    delivery: "Lieferung nach Hause",
    quantity: 1,
  },
];

const Index = () => {
  const [items, setItems] = useState<CartProduct[]>(defaultItems);

  const addSample = (p: Omit<CartProduct, "quantity">) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === p.id);
      if (found) {
        return prev.map((i) => (i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...p, quantity: 1 }];
    });
  };

  const increase = (id: string) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i)));

  const decrease = (id: string) =>
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0)
    );

  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-mm-page">
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="mb-6">
          <h1 className="text-3xl sm:text-[34px] font-bold text-mm-text">Warenkorb</h1>
          <p className="mt-1 text-sm text-mm-text-muted">
            Produkte im Warenkorb werden nicht reserviert
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_400px] gap-6 lg:gap-8 items-start">
          {/* Left column */}
          <div className="space-y-6 min-w-0">
            {items.length === 0 ? (
              <EmptyCart onAddSample={addSample} />
            ) : (
              items.map((item) => (
                <CartItem
                  key={item.id}
                  product={item}
                  onIncrease={increase}
                  onDecrease={decrease}
                  onRemove={remove}
                />
              ))
            )}

            <a
              href="#"
              className="inline-flex items-center gap-2 text-sm text-mm-text underline underline-offset-2 hover:text-mm-red transition-colors"
            >
              <Recycle className="w-4 h-4" strokeWidth={1.75} />
              Entsorgungshinweise (Altgeräte, Batterien, usw.)
            </a>
          </div>

          {/* Right column */}
          <div className="lg:sticky lg:top-6">
            <OrderSummary subtotal={subtotal} itemCount={itemCount} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
