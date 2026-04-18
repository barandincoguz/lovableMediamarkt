import type { WorkflowStep } from "@/contracts/workflow";

export function createStepDemoPayload(step: WorkflowStep) {
  switch (step) {
    case "select-provider":
      return {
        selectedProvider: "Secure Checkout Demo",
        syntheticRiskScore: "low"
      };
    case "checkout-identity":
      return {
        identityProfile: "demo-identity-pack-1",
        deliveryRegion: "Madrid",
        reviewMode: "synthetic"
      };
    case "payment-auth-demo":
      return {
        credentialProfile: "masked-profile-a",
        verificationTrace: "synthetic-run",
        challengeMode: "panel-controlled"
      };
    default:
      return {
        synthetic: true
      };
  }
}
