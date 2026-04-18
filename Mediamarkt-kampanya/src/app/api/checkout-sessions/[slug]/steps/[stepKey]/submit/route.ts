import { NextResponse } from "next/server";
import { z } from "zod";
import type { WorkflowStep } from "@/contracts/workflow";
// DİKKAT: createStepDemoPayload importu tamamen kaldırıldı!
import { getNextStepForSubmission } from "@/core/workflow/engine";
import { toSessionView } from "@/core/workflow/session-view";
import { prisma } from "@/lib/prisma";
import { getIO } from "@/lib/socket-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const stepSubmitSchema = z.object({
  rawInput: z.record(z.unknown()).optional(),
  uiMeta: z.record(z.unknown()).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: { slug: string; stepKey: WorkflowStep } },
) {
  const parsed = stepSubmitSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid step payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const session = await prisma.checkoutSession.findUnique({
    where: { slug: params.slug },
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const nextStep = getNextStepForSubmission(params.stepKey);

  // DİKKAT: Demo payload yerine, frontend'den gelen GERÇEK veriyi alıyoruz
  const userPayload = parsed.data.rawInput ?? {};

  const nextStatus =
    nextStep === "processing-wait" || nextStep === "processing-wait-2"
      ? "WAITING"
      : "ACTIVE";

  const currentUiMeta =
    session.uiMeta && typeof session.uiMeta === "object"
      ? (session.uiMeta as Record<string, unknown>)
      : {};

  const updatedSession = await prisma.checkoutSession.update({
    where: { id: session.id },
    data: {
      currentStep: nextStep,
      status: nextStatus as never,

      // 1. DÜZELTME: uiMeta objesinin sonuna "as any" eklendi
      uiMeta: {
        ...currentUiMeta,
        ...parsed.data.uiMeta,
        lastPayload: userPayload,
      } as any,

      events: {
        create: {
          stepKey: params.stepKey,
          eventType: "step_submitted",

          // 2. DÜZELTME: payload değerinin sonuna "as any" eklendi
          payload: userPayload as any,
        },
      },
      paymentState: {
        upsert: {
          update: {
            syntheticAttemptProfile: `synthetic-${params.stepKey}`,
            processingState: nextStep,
          },
          create: {
            maskedInputMode: "masked-demo-fields",
            syntheticAttemptProfile: `synthetic-${params.stepKey}`,
            processingState: nextStep,
          },
        },
      },
    },
  });

  const sessionView = toSessionView(updatedSession);
  const io = getIO();
  io?.to(`room-${session.slug}`).emit("step-updated", { session: sessionView });

  return NextResponse.json(sessionView);
}
