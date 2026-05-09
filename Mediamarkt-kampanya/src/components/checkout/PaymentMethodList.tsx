"use client";

import { Button } from "@/components/ui/button";
import { PAYMENT_METHODS, type PaymentMethodId } from "@/core/checkout/payment-methods";

interface PaymentMethodListProps {
  isPending?: boolean;
  onSubmit: (providerId: PaymentMethodId) => void;
}

export function PaymentMethodList({ isPending, onSubmit }: PaymentMethodListProps) {
  // Phase 1 invariant: exactly one method has status="active".
  // If multiple actives are introduced later, this UX (pre-selected single radio +
  // "Weiter zur Bank" button) must be revisited (see decision #28 in spec).
  const activeMethod = PAYMENT_METHODS.find((m) => m.status === "active");

  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold text-mm-text">Zahlungsart</h2>
      <p className="text-sm text-mm-text-muted">
        Zahlungsinformationen gibst du im letzten Schritt ein.
      </p>

      <ul className="space-y-2">
        {PAYMENT_METHODS.map((method) => (
          <li
            key={method.id}
            data-testid={`payment-method-${method.id}`}
            data-status={method.status}
            className="
              flex items-center gap-3 p-4 border rounded-sm bg-card
              data-[status=active]:border-mm-red data-[status=active]:border-2
              data-[status=disabled]:opacity-50 data-[status=disabled]:pointer-events-none
              data-[status=hidden]:hidden
            "
          >
            {/* Radio */}
            <div className="w-5 h-5 rounded-full border-2 border-mm-border flex items-center justify-center flex-shrink-0 data-[status=active]:border-mm-red"
                 data-status={method.status}>
              {method.status === "active" && (
                <div className="w-2.5 h-2.5 rounded-full bg-mm-red" />
              )}
            </div>

            {/* Label + description */}
            <div className="flex-1 min-w-0">
              <span className="font-medium text-mm-text">{method.label}</span>
              {method.description && (
                <p className="text-xs text-mm-text-muted mt-0.5">{method.description}</p>
              )}
              {method.status === "disabled" && (
                <p className="text-xs text-mm-text-muted mt-0.5 italic">
                  Aktuell nicht verfügbar
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <Button
        type="button"
        data-testid="provider-submit"
        onClick={() => activeMethod && onSubmit(activeMethod.id)}
        disabled={!activeMethod || isPending}
        className="w-full h-12 mt-4 bg-mm-red hover:bg-mm-red-hover text-white font-bold rounded-sm"
      >
        Weiter zur Bank
      </Button>
    </div>
  );
}
