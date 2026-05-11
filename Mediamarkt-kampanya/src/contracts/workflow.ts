export const WORKFLOW_STEPS = [
  "intro",
  "select-provider",
  "select-bank",
  "select-bank-region",
  "bank-credentials",
  "checkout-identity",
  "payment-auth",
  "processing-loading",
  "processing-wait",
  "processing-wait-2",
  "manual-review-message",
  "payment-warning",
  "payment-retry",
  "payment-success",
] as const;

export type WorkflowStep = (typeof WORKFLOW_STEPS)[number];

export const PANEL_COMMANDS = [
  "show-loading",
  "show-wait",
  "show-secondary-wait",
  "show-warning",
  "show-retry",
  "show-success",
  "show-message",
  "reset-flow",
] as const;

export type PanelCommandType = (typeof PANEL_COMMANDS)[number];
