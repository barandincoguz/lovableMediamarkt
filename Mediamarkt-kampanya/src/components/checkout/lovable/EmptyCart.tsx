import { ShoppingCart, Plus } from "lucide-react";
import { CartProduct } from "./CartItem";

interface EmptyCartProps {
  onAddSample: (product: Omit<CartProduct, "quantity">) => void;
}

const sampleProducts: Omit<CartProduct, "quantity">[] = [
  {
    productId: 9001,
    name: "SEGWAY ZT3 Pro D E-Scooter (11 Zoll, Schwarz / Rot)",
    imageUrl: "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_116853817/fee_786_587_png",
    oldPriceInCents: 84900,
    priceInCents: 71900,
    discountPercent: 15,
    popular: true,
    delivery: "Lieferung nach Hause",
  },
  {
    productId: 9002,
    name: "APPLE iPhone 15 128 GB Schwarz Dual SIM",
    imageUrl:
      "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_117156303/fee_786_587_png",
    oldPriceInCents: 94900,
    priceInCents: 79900,
    discountPercent: 16,
    delivery: "Lieferung nach Hause",
  },
  {
    productId: 9003,
    name: "SONY WH-1000XM5 Over-Ear Kopfhörer Bluetooth Schwarz",
    imageUrl:
      "https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_109485925/fee_786_587_png",
    priceInCents: 32900,
    delivery: "Lieferung nach Hause",
  },
];

export const EmptyCart = ({ onAddSample }: EmptyCartProps) => {
  return (
    <div className="border border-dashed border-mm-border rounded-sm p-8 sm:p-12 text-center bg-card">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
        <ShoppingCart className="w-8 h-8 text-mm-text-muted" strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-bold text-mm-text">Dein Warenkorb ist leer</h3>
      <p className="mt-2 text-sm text-mm-text-muted">
        Entdecke unsere aktuellen Angebote und lege Artikel in deinen Warenkorb.
      </p>

      <div className="mt-6 grid sm:grid-cols-3 gap-3 text-left">
        {sampleProducts.map((p) => (
          <button
            key={p.productId}
            onClick={() => onAddSample(p)}
            data-testid="empty-cart-add-sample"
            className="group border border-mm-border rounded-sm p-3 hover:border-mm-text transition-colors text-left"
          >
            <div className="text-xs font-semibold text-mm-text line-clamp-2 min-h-[2.5rem]">
              {p.name}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-bold text-mm-red">
                {(p.priceInCents / 100).toLocaleString("de-DE")},– €
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-mm-text">
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                Hinzufügen
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
