import { ChevronDown, Info, RotateCcw, Smile, ShieldCheck, Truck, Zap } from "lucide-react";
import { useState } from "react";
import { formatEuro } from "./CartItem";

interface OrderSummaryProps {
  subtotal: number;
  itemCount: number;
}

export const OrderSummary = ({ subtotal, itemCount }: OrderSummaryProps) => {
  const [open, setOpen] = useState(true);
  const total = subtotal;
  const empty = itemCount === 0;

  return (
    <aside className="bg-mm-summary rounded-sm p-5 sm:p-6">
      <h2 className="text-xl font-bold text-mm-text">Zusammenfassung</h2>
      <p className="mt-2 text-sm text-mm-text-muted leading-relaxed">
        Aktionscodes oder Geschenkkarten können im Bezahlungsschritt hinzugefügt werden
      </p>

      <div className="mt-5 border-t border-mm-border" />

      {/* Subtotal */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-4 text-left"
      >
        <span className="text-base font-semibold text-mm-text">Zwischensumme</span>
        <span className="flex items-center gap-3">
          <span className="text-base font-semibold text-mm-text">{formatEuro(subtotal)}</span>
          <ChevronDown
            className={`w-5 h-5 text-mm-text transition-transform ${open ? "" : "-rotate-90"}`}
            strokeWidth={2}
          />
        </span>
      </button>

      <div className="border-t border-mm-border" />

      {/* Shipping */}
      <div className="flex items-center justify-between py-4">
        <span className="flex items-center gap-2 text-base font-medium text-mm-text">
          Lieferkosten
          <Info className="w-4 h-4 text-mm-text-muted" strokeWidth={1.75} />
        </span>
        <span className="text-base text-mm-text">{empty ? "—" : "Gratis"}</span>
      </div>

      <div className="border-t border-mm-border" />

      {/* Total */}
      <div className="flex items-start justify-between py-4">
        <div>
          <div className="text-base font-bold text-mm-text">Gesamtsumme</div>
          <div className="text-xs text-mm-text-muted mt-0.5">inkl. MwSt.</div>
        </div>
        <span className="text-base font-bold text-mm-text">{formatEuro(total)}</span>
      </div>

      <div className="border-t border-mm-border" />

      {/* Promo */}
      <div className="flex items-center justify-between py-4 gap-3">
        <span className="text-base font-semibold text-mm-text">Aktionscode</span>
        <button className="border border-mm-text text-mm-text font-semibold text-sm px-5 py-2 rounded-sm hover:bg-card transition-colors">
          Hinzufügen
        </button>
      </div>

      {/* CTA */}
      <button
        disabled={empty}
        className="w-full mt-2 bg-mm-red text-mm-red-foreground font-bold text-base py-3.5 rounded-sm hover:bg-mm-red-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Zur Kasse gehen
      </button>

      {/* Benefits list */}
      <ul className="mt-6 space-y-3 text-sm text-mm-text">
        <li className="flex items-start gap-2.5">
          <RotateCcw className="w-4 h-4 mt-0.5 flex-shrink-0 text-mm-text" strokeWidth={1.75} />
          <span>
            30 Tage freiwilliges Rückgaberecht
            <sup>12</sup> im Markt und online
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <Smile className="w-4 h-4 mt-0.5 flex-shrink-0 text-mm-text" strokeWidth={1.75} />
          <span>Online bestellen &amp; im Markt abholen</span>
        </li>
        <li className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 mt-0.5 flex-shrink-0 text-mm-text" strokeWidth={1.75} />
          <span>Services passend zu deinem Gerät</span>
        </li>
        <li className="flex items-start gap-2.5">
          <Truck className="w-4 h-4 mt-0.5 flex-shrink-0 text-mm-text" strokeWidth={1.75} />
          <span>Kostenlose Lieferung ab 69€ Bestellwert*</span>
        </li>
        <li className="flex items-start gap-2.5">
          <Zap className="w-4 h-4 mt-0.5 flex-shrink-0 text-mm-text" strokeWidth={1.75} />
          <span>Sofort Lieferung in 90 Minuten möglich</span>
        </li>
      </ul>
    </aside>
  );
};
