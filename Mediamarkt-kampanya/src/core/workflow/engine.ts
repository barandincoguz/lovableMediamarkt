import type { PanelCommandType, WorkflowStep } from "@/contracts/workflow";

const submitTransitions: Partial<Record<WorkflowStep, WorkflowStep>> = {
  intro: "select-provider",
  "select-provider": "checkout-identity",
  "checkout-identity": "payment-auth-demo",
  "payment-auth-demo": "processing-loading",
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
      return { nextStep: "demo-warning", status: "WARNING" };
    case "show-retry":
      return { nextStep: "demo-retry", status: "RETRY" };
    case "show-success":
      return { nextStep: "demo-success", status: "SUCCESS" };
    case "show-message":
      return { nextStep: "manual-review-message", status: "ACTIVE" };
    case "reset-flow":
      return { nextStep: "intro", status: "ACTIVE" };
  }
}
