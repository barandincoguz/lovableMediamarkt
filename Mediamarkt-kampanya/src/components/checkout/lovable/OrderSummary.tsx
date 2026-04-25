import { ChevronDown, Info, RotateCcw, Smile, ShieldCheck, Truck, Zap, Loader2 } from "lucide-react";
import { useState } from "react";
import { formatCurrencyFromCents } from "@/lib/format";

interface OrderSummaryProps {
  subtotal: number;
  itemCount: number;
  shipping?: number;
  grandTotal?: number;
  isPending?: boolean;
  onAction?: () => void;
  actionLabel?: string;
  showBenefits?: boolean;
  hideAction?: boolean;
}

export const OrderSummary = ({
  subtotal,
  itemCount,
  shipping = 0,
  grandTotal,
  isPending = false,
  onAction,
  actionLabel = "Zur Kasse gehen",
  showBenefits = true,
  hideAction = false,
}: OrderSummaryProps) => {
  const [open, setOpen] = useState(true);
  const finalTotal = grandTotal ?? (subtotal + shipping);
  const empty = itemCount === 0;

  return (
    <aside className="bg-mm-summary rounded-sm p-5 sm:p-6 sticky top-4">
      <h2 className="text-xl font-bold text-mm-text">Zusammenfassung</h2>
      <p className="mt-2 text-sm text-mm-text-muted leading-relaxed">
        Aktionscodes oder Geschenkkarten können im Bezahlungsschritt hinzugefügt werden
      </p>

      <div className="mt-5 border-t border-mm-border" />

      {/* Subtotal */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-4 text-left"
      >
        <span className="text-base font-semibold text-mm-text">Zwischensumme</span>
        <span className="flex items-center gap-3">
          <span className="text-base font-semibold text-mm-text">{formatCurrencyFromCents(subtotal)}</span>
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
        <span className="text-base text-mm-text">
          {empty ? "—" : shipping === 0 ? "Gratis" : formatCurrencyFromCents(shipping)}
        </span>
      </div>

      <div className="border-t border-mm-border" />

      {/* Total */}
      <div className="flex items-start justify-between py-4">
        <div>
          <div className="text-base font-bold text-mm-text">Gesamtsumme</div>
          <div className="text-xs text-mm-text-muted mt-0.5">inkl. MwSt.</div>
        </div>
        <span className="text-base font-bold text-mm-text">{formatCurrencyFromCents(finalTotal)}</span>
      </div>

      <div className="border-t border-mm-border" />

      {/* Promo */}
      <div className="flex items-center justify-between py-4 gap-3">
        <span className="text-base font-semibold text-mm-text">Aktionscode</span>
        <button type="button" className="border border-mm-text text-mm-text font-semibold text-sm px-5 py-2 rounded-sm hover:bg-card transition-colors">
          Hinzufügen
        </button>
      </div>

      {/* CTA */}
      {!hideAction && (
        <button
          type={onAction ? "button" : "submit"}
          onClick={onAction}
          disabled={empty || isPending}
          className="w-full mt-2 bg-mm-red text-mm-red-foreground font-bold text-base py-3.5 rounded-sm hover:bg-mm-red-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          {actionLabel}
        </button>
      )}

      {/* Benefits list */}
      {showBenefits && (
        <ul className="mt-6 space-y-3 text-sm text-mm-text">
          <li className="flex items-start gap-2.5">
            <RotateCcw className="w-4 h-4 mt-0.5 flex-shrink-0 text-mm-text" strokeWidth={1.75} />
            <span>
              30 Tage freiwilliges Rückgaberecht im Markt und online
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
            <span>Sofortlieferung in 90 Minuten möglich</span>
          </li>
        </ul>
      )}
    </aside>
  );
};
