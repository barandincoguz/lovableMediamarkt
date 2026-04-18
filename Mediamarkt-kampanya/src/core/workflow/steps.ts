import type { WorkflowStep } from "@/contracts/workflow";

export const stepTitles: Record<WorkflowStep, string> = {
  intro: "Bestellung wird geprüft",
  "select-provider": "Zahlungsart auswählen",
  "checkout-identity": "Bestelldaten bestätigen",
  "payment-auth-demo": "Demo-Bestätigung",
  "processing-loading": "Prüfung wird initialisiert",
  "processing-wait": "Bitte warten",
  "processing-wait-2": "Ihre Bestellung wird weiter verarbeitet",
  "manual-review-message": "Hinweis vom Operator",
  "demo-warning": "Zusätzliche Prüfung erforderlich",
  "demo-retry": "Bitte erneut versuchen",
  "demo-success": "Bestellung bestätigt"
};
