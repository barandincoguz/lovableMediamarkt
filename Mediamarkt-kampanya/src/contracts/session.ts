import type { PanelCommandType, WorkflowStep } from "@/contracts/workflow";

export interface CartLineInput {
  productId: number;
  slug: string;
  name: string;
  priceInCents: number;
  quantity: number;
  imageUrl: string;
}

export interface CheckoutSessionPayload {
  cartItems: CartLineInput[];
  customerSnapshot: {
    salutation?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    street?: string;
    houseNumber?: string;
    postalCode?: string;
    city?: string;
  };
  selectedPaymentMethod?: string;
}

export interface StepSubmitPayload {
  rawInput?: Record<string, unknown>;
  uiMeta?: Record<string, unknown>;
}

export interface PanelCommandPayload {
  commandType: PanelCommandType;
  message?: string;
}

export interface SessionView {
  id: number;
  slug: string;
  status: string;
  currentStep: WorkflowStep;
  selectedPaymentMethod: string | null;
  cartSnapshot: CartLineInput[];
  customerSnapshot: Record<string, unknown> | null;
  uiMeta: Record<string, unknown> | null;
  updatedAt: string;
}
