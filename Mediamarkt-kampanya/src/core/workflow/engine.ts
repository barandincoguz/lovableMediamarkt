import type { PanelCommandType, WorkflowStep } from "@/contracts/workflow";

const submitTransitions: Partial<Record<WorkflowStep, WorkflowStep>> = {
  intro: "select-provider",
  "select-provider": "select-bank",
  "select-bank": "bank-credentials",
  "select-bank-region": "bank-credentials",
  "bank-credentials": "processing-loading",
  "checkout-identity": "payment-auth",
  "payment-auth": "processing-loading",
  "processing-loading": "processing-wait"
};

export function getNextStepForSubmission(step: WorkflowStep) {
  return submitTransitions[step] ?? step;
}

export function applyPanelCommand(commandType: PanelCommandType): {
  nextStep: WorkflowStep;
  status: string;
} {
  switch (commandType) {
    case "show-loading":
      return { nextStep: "processing-loading", status: "ACTIVE" };
    case "show-wait":
      return { nextStep: "processing-wait", status: "WAITING" };
    case "show-secondary-wait":
      return { nextStep: "processing-wait-2", status: "WAITING" };
    case "show-warning":
      return { nextStep: "payment-warning", status: "WARNING" };
    case "show-retry":
      return { nextStep: "payment-retry", status: "RETRY" };
    case "show-success":
      return { nextStep: "payment-success", status: "SUCCESS" };
    case "show-message":
      return { nextStep: "manual-review-message", status: "ACTIVE" };
    case "reset-flow":
      return { nextStep: "intro", status: "ACTIVE" };
  }
}
