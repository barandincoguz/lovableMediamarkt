export const WORKFLOW_STEPS = [
  "intro",
  "select-provider",
  "checkout-identity",
  "payment-auth-demo",
  "processing-loading",
  "processing-wait",
  "processing-wait-2",
  "manual-review-message",
  "demo-warning",
  "demo-retry",
  "demo-success"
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
  "reset-flow"
] as const;

export type PanelCommandType = (typeof PANEL_COMMANDS)[number];
