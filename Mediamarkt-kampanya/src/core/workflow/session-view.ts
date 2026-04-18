import type { CheckoutSession } from "@prisma/client";
import type { SessionView } from "@/contracts/session";
import type { WorkflowStep } from "@/contracts/workflow";

type SessionRecord = CheckoutSession & {
  cartSnapshot: unknown;
  customerSnapshot: unknown;
  uiMeta: unknown;
};

export function toSessionView(session: SessionRecord): SessionView {
  return {
    id: session.id,
    slug: session.slug,
    status: session.status,
    currentStep: session.currentStep as WorkflowStep,
    selectedPaymentMethod: session.selectedPaymentMethod,
    cartSnapshot:
      ((session.cartSnapshot as unknown) as SessionView["cartSnapshot"]) || [],
    customerSnapshot:
      ((session.customerSnapshot as unknown) as Record<string, unknown>) || null,
    uiMeta: ((session.uiMeta as unknown) as Record<string, unknown>) || null,
    updatedAt: session.updatedAt.toISOString()
  };
}
