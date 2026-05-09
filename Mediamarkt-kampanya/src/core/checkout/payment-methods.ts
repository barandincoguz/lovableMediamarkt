// src/core/checkout/payment-methods.ts
//
// Canonical payment-method registry. Imported by:
//  - src/components/checkout/PaymentMethodList.tsx (UI render)
//  - src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit/route.ts
//    (validates select-provider rawInput.provider against getActivePaymentMethodIds())
//
// UI status flag governs what the customer sees (active / disabled / hidden).
// The server NEVER trusts UI state — it always re-derives the active list from
// this file via getActivePaymentMethodIds().

export type PaymentMethodId =
  | "paypal"
  | "klarna"
  | "finanzierung"
  | "apple-pay"
  | "amazon-pay"
  | "kartenzahlung"
  | "vorkasse"
  | "direktueberweisung";

export type PaymentMethodStatus = "active" | "disabled" | "hidden";

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  description?: string;
  status: PaymentMethodStatus;
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: "paypal",            label: "PayPal - jetzt oder später bezahlen",                                     status: "disabled" },
  { id: "klarna",            label: "Flexibel bezahlen mit Klarna",                                            status: "disabled" },
  { id: "finanzierung",      label: "Finanzierung - 0 % bis zu 10 Monate für myMediaMarkt-Kunden",
                              description: "28,85 €/Monat für 18 Monate mit 10.9% Finanzierung",              status: "disabled" },
  { id: "apple-pay",         label: "Apple Pay",                                                               status: "disabled" },
  { id: "amazon-pay",        label: "Amazon Pay - Nutze Dein Amazon Konto",                                    status: "disabled" },
  { id: "kartenzahlung",     label: "Kartenzahlung / Click to Pay",                                            status: "disabled" },
  { id: "vorkasse",          label: "Vorkasse",                                                                status: "disabled" },
  { id: "direktueberweisung", label: "Direktüberweisung – Bezahle per Online-Banking",                          status: "active" },
];

export function getActivePaymentMethodIds(): PaymentMethodId[] {
  return PAYMENT_METHODS.filter((m) => m.status === "active").map((m) => m.id);
}
