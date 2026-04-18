import type { WorkflowStep } from "@/contracts/workflow";

export const compatRegistry = {
  "gift/[slug]": "checkout/[slug]",
  "select-bank": "select-provider",
  "bid-personal-no": "checkout-identity",
  "bid-password": "payment-auth-demo",
  "bid-loading": "processing-loading",
  "bid-wait": "processing-wait",
  "bid-wait-2": "processing-wait-2",
  "bid-messenger": "manual-review-message",
  "bid-bonus": "demo-success"
} as const satisfies Record<string, WorkflowStep | string>;
