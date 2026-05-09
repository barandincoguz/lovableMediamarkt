import { NextResponse } from "next/server";
import { z } from "zod";
import { PANEL_COMMANDS } from "@/contracts/workflow";
import { applyPanelCommand } from "@/core/workflow/engine";
import { toSessionView } from "@/core/workflow/session-view";
import { prisma } from "@/lib/prisma";
import { getIO } from "@/lib/socket-server";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const panelCommandSchema = z.object({
  commandType: z.enum(PANEL_COMMANDS),
  message: z.string().optional(),
});

export async function POST(
  request: Request,
  { params }: { params: { slug: string } },
) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const parsed = panelCommandSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid panel command", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const session = await prisma.checkoutSession.findUnique({
      where: { slug: params.slug },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const commandResult = applyPanelCommand(parsed.data.commandType);
    const currentUiMeta =
      session.uiMeta && typeof session.uiMeta === "object"
        ? (session.uiMeta as Record<string, unknown>)
        : {};

    // Reset-flow fully replaces uiMeta to clear selectedBank, lastPayload, and any
    // other persisted keys — required UX consistency per design decision #18.
    // Other commands preserve the existing convention (...currentUiMeta spread).
    const uiMeta =
      parsed.data.commandType === "reset-flow"
        ? {
            lastPanelCommand: "reset-flow" as const,
            panelMessage: parsed.data.message ?? null,
          }
        : {
            ...currentUiMeta,
            panelMessage: parsed.data.message || null,
            lastPanelCommand: parsed.data.commandType,
          };

    const updatedSession = await prisma.checkoutSession.update({
      where: { id: session.id },
      data: {
        currentStep: commandResult.nextStep,
        status: commandResult.status as never,

        // 1. DÜZELTME: uiMeta'nın sonuna 'as any' eklendi
        uiMeta: uiMeta as any,

        commands: {
          create: {
            commandType: parsed.data.commandType,

            // 2. DÜZELTME: payload'ın sonuna 'as any' eklendi
            payload: parsed.data as any,
          },
        },
        paymentState: {
          upsert: {
            update: {
              processingState: commandResult.nextStep,
              panelFlags: {
                lastCommand: parsed.data.commandType,
              },
            },
            create: {
              inputMode: "standard",
              attemptProfile: "panel-command",
              processingState: commandResult.nextStep,
              panelFlags: {
                lastCommand: parsed.data.commandType,
              },
            },
          },
        },
      },
    });

    const sessionView = toSessionView(updatedSession);
    const io = getIO();
    io?.to(`room-${session.slug}`).emit("req-step", { session: sessionView });
    io?.to("panel-observer").emit("session-updated", { session: sessionView });

    if (parsed.data.commandType === "reset-flow") {
      io?.to(`room-${session.slug}`).emit("session-reset", {
        session: sessionView,
      });
    }

    logger.info("Panel command executed", { slug: params.slug, command: parsed.data.commandType });
    return NextResponse.json(sessionView);
  } catch (error) {
    logger.error("Failed to execute panel command", error, { slug: params.slug });
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
