import { NextResponse } from "next/server";
import { z } from "zod";
import type { WorkflowStep } from "@/contracts/workflow";
// DİKKAT: Eski payload üreticiler kaldırıldı!
import { getNextStepForSubmission } from "@/core/workflow/engine";
import { toSessionView } from "@/core/workflow/session-view";
import { getActivePaymentMethodIds } from "@/core/checkout/payment-methods";
import { BANKS } from "@/core/checkout/banks";
import { BANK_REGIONS } from "@/core/checkout/bank-regions";
import { getCredentialsConfig } from "@/core/checkout/bank-credentials";
import { prisma } from "@/lib/prisma";
import { getIO } from "@/lib/socket-server";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Strip server-owned uiMeta keys from any client-supplied uiMeta.
 * The submit route is the canonical writer of selectedBank and
 * selectedBankRegion — clients MUST NOT influence these via the
 * optional uiMeta field. Defense-in-depth on top of the
 * spread-first-strip-last pattern in cancel/back branches.
 *
 * Also defends against non-object inputs (arrays, primitives, null)
 * which a malicious client could send to crash the spread.
 */
function sanitizeClientUiMeta(meta: unknown): Record<string, unknown> {
  if (typeof meta !== "object" || meta === null || Array.isArray(meta)) {
    return {};
  }
  const {
    selectedBank: _b,
    selectedBankRegion: _r,
    bankCredentials: _c,
    ...safe
  } = meta as Record<string, unknown>;
  return safe;
}

const stepSubmitSchema = z.object({
  rawInput: z.record(z.unknown()).optional(),
  uiMeta: z.record(z.unknown()).optional(),
});

const addressSchema = z.object({
  salutation: z.string().optional(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  street: z.string().min(1),
  houseNumber: z.string().min(1),
  postalCode: z.string().min(1),
  city: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email(),
});

const selectBankBodySchema = z
  .object({
    bankSlug: z.string().optional(),
    cancel: z.literal(true).optional(),
  })
  .superRefine((data, ctx) => {
    const hasSlug = data.bankSlug !== undefined;
    const hasCancel = data.cancel === true;
    if (hasSlug === hasCancel) {
      ctx.addIssue({
        code: "custom",
        message: hasSlug
          ? "Provide exactly one of bankSlug or cancel, not both"
          : "Provide either bankSlug or cancel",
      });
    }
    if (hasSlug && !BANKS.some((b) => b.slug === data.bankSlug)) {
      ctx.addIssue({
        code: "custom",
        path: ["bankSlug"],
        message: "Unknown bank",
      });
    }
  });

const selectBankRegionBodySchema = z
  .object({
    regionSlug: z.string().optional(),
    back: z.literal(true).optional(),
    cancel: z.literal(true).optional(),
  })
  .superRefine((data, ctx) => {
    const flags = [
      data.regionSlug !== undefined,
      data.back === true,
      data.cancel === true,
    ];
    const count = flags.filter(Boolean).length;
    if (count !== 1) {
      ctx.addIssue({
        code: "custom",
        message: "Provide exactly one of regionSlug, back, or cancel",
      });
    }
  });

// bank-credentials body: XOR between cancel and credential fields.
// rawInput holds either { cancelBankCredentials: true } OR a map of
// credential-field-key → string (validated against config in the handler).
const bankCredentialsBodySchema = z.record(z.string(), z.unknown())
  .superRefine((raw, ctx) => {
    const isCancel = raw.cancelBankCredentials === true;
    const credentialKeys = Object.keys(raw).filter(
      (k) => k !== "cancelBankCredentials",
    );
    const hasCredentials = credentialKeys.length > 0;

    if (isCancel && hasCredentials) {
      ctx.addIssue({
        code: "custom",
        message: "İptal ve veri birlikte gönderilemez",
      });
    }
    if (!isCancel && !hasCredentials) {
      ctx.addIssue({
        code: "custom",
        message: "Kimlik bilgileri veya iptal gerekli",
      });
    }
  });

export async function POST(
  request: Request,
  { params }: { params: { slug: string; stepKey: WorkflowStep } },
) {
  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const parsed = stepSubmitSchema.safeParse(rawBody);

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

    // Stale-submit guard: reject if the session has moved on since the
    // client formed this request. Prevents two-key uiMeta corruption when
    // a buyer F5-submits an old body after an operator command. Buyer's
    // React Query polling and socket listeners recover automatically on 409.
    if (session.currentStep !== params.stepKey) {
      return NextResponse.json(
        {
          error: "Stale submission — session has moved on",
          currentStep: session.currentStep,
        },
        { status: 409 },
      );
    }

    // DİKKAT: Frontend'den gelen GERÇEK veriyi alıyoruz
    const userPayload = parsed.data.rawInput ?? {};

    // NEW: select-provider validation
    if (params.stepKey === "select-provider") {
      const activeIds = getActivePaymentMethodIds() as string[];
      const provider = (userPayload as { provider?: unknown }).provider;
      if (typeof provider !== "string" || !activeIds.includes(provider)) {
        return NextResponse.json(
          { error: "Ungültige Zahlungsmethode" },
          { status: 400 },
        );
      }
    }

    // NEW: select-bank validation (discriminated body)
    if (params.stepKey === "select-bank") {
      const bankParsed = selectBankBodySchema.safeParse(userPayload);
      if (!bankParsed.success) {
        return NextResponse.json(
          { error: "Invalid select-bank payload", details: bankParsed.error.flatten() },
          { status: 400 },
        );
      }
    }

    // NEW: select-bank-region validation (3-way discriminated body + membership check)
    if (params.stepKey === "select-bank-region") {
      const regionParsed = selectBankRegionBodySchema.safeParse(userPayload);
      if (!regionParsed.success) {
        return NextResponse.json(
          { error: "Invalid select-bank-region payload", details: regionParsed.error.flatten() },
          { status: 400 },
        );
      }
      // Membership check — needs session for parent slug.
      if (regionParsed.data.regionSlug !== undefined) {
        const parentSlug = (session.uiMeta as { selectedBank?: string } | null)?.selectedBank;
        if (!parentSlug) {
          return NextResponse.json(
            { error: "No parent bank selected" },
            { status: 400 },
          );
        }
        const regions = Object.hasOwn(BANK_REGIONS, parentSlug)
          ? BANK_REGIONS[parentSlug]
          : undefined;
        if (!Array.isArray(regions) || !regions.some((r) => r.slug === regionParsed.data.regionSlug)) {
          return NextResponse.json(
            { error: "Region does not belong to selected bank" },
            { status: 400 },
          );
        }
      }
    }

    // When the intro step is submitted, validate and persist the address
    let customerSnapshotData: Record<string, unknown> | undefined;
    if (params.stepKey === "intro") {
      const addressParsed = addressSchema.safeParse(userPayload);
      if (!addressParsed.success) {
        return NextResponse.json(
          { error: "Geçersiz adres verisi", details: addressParsed.error.flatten() },
          { status: 400 },
        );
      }
      customerSnapshotData = addressParsed.data;
    }

    // ── bank-credentials branch — early return before generic block ──
    // Canonical storage: credentials live ONLY in uiMeta.bankCredentials.
    // SessionEvent.payload records FIELD KEYS only — never credential values.
    if (params.stepKey === "bank-credentials") {
      const credsParsed = bankCredentialsBodySchema.safeParse(userPayload);
      if (!credsParsed.success) {
        return NextResponse.json(
          { error: "Invalid bank-credentials payload", details: credsParsed.error.flatten() },
          { status: 400 },
        );
      }
      const raw = credsParsed.data;

      const credsCurrentMeta =
        session.uiMeta && typeof session.uiMeta === "object"
          ? (session.uiMeta as Record<string, unknown>)
          : {};

      const credsBankSlug = credsCurrentMeta.selectedBank;
      if (typeof credsBankSlug !== "string" || !BANKS.some((b) => b.slug === credsBankSlug)) {
        return NextResponse.json(
          { error: "Geçersiz banka durumu" },
          { status: 400 },
        );
      }
      const credsRegionSlug =
        typeof credsCurrentMeta.selectedBankRegion === "string"
          ? credsCurrentMeta.selectedBankRegion
          : undefined;

      const credsCleanClientMeta = sanitizeClientUiMeta(parsed.data.uiMeta);
      const isCancel = raw.cancelBankCredentials === true;

      if (isCancel) {
        // Path B: "Ändern" — strip bankCredentials, preserve selectedBank+Region
        const { bankCredentials: _strip, ...preservedMeta } = credsCurrentMeta;
        const credsHasRegion = typeof preservedMeta.selectedBankRegion === "string";

        const updatedSession = await prisma.checkoutSession.update({
          where: { id: session.id },
          data: {
            currentStep: credsHasRegion ? "select-bank-region" : "select-bank",
            uiMeta: { ...credsCleanClientMeta, ...preservedMeta } as never,
          },
        });

        const sessionView = toSessionView(updatedSession);
        const io = getIO();
        io?.to(`room-${session.slug}`).emit("step-updated", { session: sessionView });
        io?.to("panel-observer").emit("session-updated", { session: sessionView });
        logger.info("Bank credentials cancelled (Ändern)", {
          slug: params.slug,
          backTo: credsHasRegion ? "select-bank-region" : "select-bank",
        });
        return NextResponse.json(sessionView);
      }

      // Path A: credentials submit
      const config = getCredentialsConfig(credsBankSlug, credsRegionSlug);
      const credentials: Record<string, string> = {};
      for (const field of config.fields) {
        const value = raw[field.key];
        if (typeof value !== "string" || value.trim() === "") {
          return NextResponse.json(
            { error: "Zorunlu alan eksik", missingField: field.key },
            { status: 400 },
          );
        }
        credentials[field.key] = value; // plaintext, demo intent
      }

      const updatedSession = await prisma.checkoutSession.update({
        where: { id: session.id },
        data: {
          currentStep: "processing-loading",
          uiMeta: {
            ...credsCleanClientMeta,
            selectedBank: credsBankSlug,
            ...(credsRegionSlug ? { selectedBankRegion: credsRegionSlug } : {}),
            bankCredentials: credentials,
          } as never,
          events: {
            create: {
              stepKey: params.stepKey,
              eventType: "step_submitted",
              // CANONICAL: keys only, never values.
              payload: {
                step: "bank-credentials",
                fields: Object.keys(credentials),
              } as never,
            },
          },
          paymentState: {
            upsert: {
              update: {
                attemptProfile: `profile-${params.stepKey}`,
                processingState: "processing-loading",
              },
              create: {
                inputMode: "standard",
                attemptProfile: `profile-${params.stepKey}`,
                processingState: "processing-loading",
              },
            },
          },
        },
      });

      const sessionView = toSessionView(updatedSession);
      const io = getIO();
      io?.to(`room-${session.slug}`).emit("step-updated", { session: sessionView });
      io?.to("panel-observer").emit("session-updated", { session: sessionView });
      logger.info("Bank credentials submitted", {
        slug: params.slug,
        bank: credsBankSlug,
        region: credsRegionSlug ?? null,
        fields: Object.keys(credentials),
      });
      return NextResponse.json(sessionView);
    }

    let nextStep: WorkflowStep = getNextStepForSubmission(params.stepKey);
    let cancelSelectBank = false;
    let regionForward = false;
    let regionBack = false;
    let regionCancel = false;

    if (params.stepKey === "select-bank") {
      // selectBankBodySchema already validated above
      if ((userPayload as { cancel?: boolean }).cancel === true) {
        nextStep = "select-provider";
        cancelSelectBank = true;
      } else {
        // Forward path: engine default is processing-loading, but if the picked
        // bank has hasRegions=true (Sparkasse, Volks and Raiffeisen) we route
        // to the new region-picker step instead.
        const bankSlug = (userPayload as { bankSlug?: string }).bankSlug;
        const bank = bankSlug ? BANKS.find((b) => b.slug === bankSlug) : undefined;
        if (bank?.hasRegions) {
          nextStep = "select-bank-region";
        }
      }
    }

    if (params.stepKey === "select-bank-region") {
      // selectBankRegionBodySchema already validated above
      if ((userPayload as { cancel?: boolean }).cancel === true) {
        nextStep = "select-provider";
        regionCancel = true;
      } else if ((userPayload as { back?: boolean }).back === true) {
        nextStep = "select-bank";
        regionBack = true;
      } else {
        // Forward path: engine's submitTransitions["select-bank-region"]
        // now routes to "bank-credentials". Keep that default; just flag
        // for downstream uiMeta writes.
        regionForward = true;
      }
    }

    const nextStatus =
      nextStep === "processing-wait" || nextStep === "processing-wait-2"
        ? "WAITING"
        : "ACTIVE";

    const currentUiMeta =
      session.uiMeta && typeof session.uiMeta === "object"
        ? (session.uiMeta as Record<string, unknown>)
        : {};

    // uiMeta write — handle select-bank cancel (key removal) vs forward (key write)
    let nextUiMeta: Record<string, unknown>;
    if (cancelSelectBank) {
      // Spread client uiMeta FIRST, then strip — prevents adversarial client from
      // reintroducing selectedBank via { uiMeta: { selectedBank: "..." } }.
      const baseUiMeta = { ...currentUiMeta, ...sanitizeClientUiMeta(parsed.data.uiMeta) };
      const { selectedBank: _removed, ...uiMetaWithoutBank } = baseUiMeta;
      nextUiMeta = {
        ...uiMetaWithoutBank,
        lastPayload: userPayload,
      };
    } else if (regionCancel) {
      // Cancel from region picker — remove BOTH selectedBank and selectedBankRegion.
      // Spread client uiMeta FIRST, then strip — prevents adversarial client from
      // reintroducing the keys via { uiMeta: { selectedBank: "..." } }.
      const baseUiMeta = { ...currentUiMeta, ...sanitizeClientUiMeta(parsed.data.uiMeta) };
      const {
        selectedBank: _bRemoved,
        selectedBankRegion: _rRemoved,
        ...uiMetaWithoutBoth
      } = baseUiMeta;
      nextUiMeta = {
        ...uiMetaWithoutBoth,
        lastPayload: userPayload,
      };
    } else if (regionBack) {
      // Back from region picker — remove ONLY selectedBankRegion, keep selectedBank.
      // Spread client uiMeta FIRST, then strip — prevents adversarial reintroduction.
      const baseUiMeta = { ...currentUiMeta, ...sanitizeClientUiMeta(parsed.data.uiMeta) };
      const { selectedBankRegion: _rRemoved, ...uiMetaWithoutRegion } = baseUiMeta;
      nextUiMeta = {
        ...uiMetaWithoutRegion,
        lastPayload: userPayload,
      };
    } else if (regionForward) {
      // Forward in region picker — write selectedBankRegion.
      const regionSlug = (userPayload as { regionSlug: string }).regionSlug;
      nextUiMeta = {
        ...currentUiMeta,
        ...sanitizeClientUiMeta(parsed.data.uiMeta),
        selectedBankRegion: regionSlug,
        lastPayload: userPayload,
      };
    } else if (params.stepKey === "select-bank") {
      // Forward: write selectedBank
      const bankSlug = (userPayload as { bankSlug: string }).bankSlug;
      nextUiMeta = {
        ...currentUiMeta,
        ...sanitizeClientUiMeta(parsed.data.uiMeta),
        selectedBank: bankSlug,
        lastPayload: userPayload,
      };
    } else {
      // Default behavior for all other steps (intro, payment-auth, etc.)
      nextUiMeta = {
        ...currentUiMeta,
        ...sanitizeClientUiMeta(parsed.data.uiMeta),
        lastPayload: userPayload,
      };
    }

    const updatedSession = await prisma.checkoutSession.update({
      where: { id: session.id },
      data: {
        currentStep: nextStep,
        status: nextStatus as never,
        ...(customerSnapshotData !== undefined && { customerSnapshot: customerSnapshotData as any }),

        // 1. DÜZELTME: uiMeta objesinin sonuna "as any" eklendi
        uiMeta: nextUiMeta as any,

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
              attemptProfile: `profile-${params.stepKey}`,
              processingState: nextStep,
            },
            create: {
              inputMode: "standard",
              attemptProfile: `profile-${params.stepKey}`,
              processingState: nextStep,
            },
          },
        },
      },
    });

    const sessionView = toSessionView(updatedSession);
    const io = getIO();
    io?.to(`room-${session.slug}`).emit("step-updated", { session: sessionView });
    io?.to("panel-observer").emit("session-updated", { session: sessionView });

    logger.info("Checkout step submitted", { slug: params.slug, step: params.stepKey, nextStep });
    return NextResponse.json(sessionView);
  } catch (error) {
    logger.error("Failed to submit checkout step", error, { slug: params.slug, step: params.stepKey });
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
