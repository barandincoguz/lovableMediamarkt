import type { WorkflowStep } from "@/contracts/workflow";

export const stepTitles: Record<WorkflowStep, string> = {
  intro: "Bestellung wird geprüft",
  "select-provider": "Zahlungsart auswählen",
  "select-bank": "Wählen Sie Ihre Bank",
  "select-bank-region": "Wählen Sie Ihre Filiale",
  "bank-credentials": "Anmeldung bei Ihrer Bank",
  "checkout-identity": "Bestelldaten bestätigen",
  "payment-auth": "Zahlung verifizieren",
  "processing-loading": "Prüfung wird initialisiert",
  "processing-wait": "Bitte warten",
  "processing-wait-2": "Ihre Bestellung wird weiter verarbeitet",
  "manual-review-message": "Hinweis vom Operator",
  "payment-warning": "Zusätzliche Prüfung erforderlich",
  "payment-retry": "Bitte erneut versuchen",
  "payment-success": "Bestellung bestätigt"
};
