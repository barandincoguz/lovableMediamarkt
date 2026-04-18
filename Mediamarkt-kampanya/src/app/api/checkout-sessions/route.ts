import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { toSessionView } from "@/core/workflow/session-view";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const createCheckoutSchema = z.object({
  cartItems: z
    .array(
      z.object({
        productId: z.number(),
        slug: z.string(),
        name: z.string(),
        priceInCents: z.number(),
        quantity: z.number().min(1),
        imageUrl: z.string()
      })
    )
    .min(1),
  customerSnapshot: z
    .object({
      salutation: z.string().optional(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      street: z.string().optional(),
      houseNumber: z.string().optional(),
      postalCode: z.string().optional(),
      city: z.string().optional()
    })
    .optional(),
  selectedPaymentMethod: z.string().optional()
});

export async function POST(request: Request) {
  const parsed = createCheckoutSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid checkout payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const session = await prisma.checkoutSession.create({
    data: {
      slug: `mm-${randomUUID().slice(0, 8)}`,
      cartSnapshot: parsed.data.cartItems,
      customerSnapshot: parsed.data.customerSnapshot ?? {},
      selectedPaymentMethod: parsed.data.selectedPaymentMethod ?? "Secure Checkout Demo",
      uiMeta: {
        source: "checkout-launcher",
        demoMode: true
      },
      paymentState: {
        create: {
          maskedInputMode: "masked-demo-fields",
          syntheticAttemptProfile: "profile-a",
          processingState: "idle",
          panelFlags: {
            panelControlled: true
          }
        }
      }
    }
  });

  return NextResponse.json(toSessionView(session), { status: 201 });
}
