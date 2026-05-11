"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { useErrorBoundary } from "react-error-boundary";

import type { SessionView } from "@/contracts/session";
import type { WorkflowStep } from "@/contracts/workflow";
import { fetchCheckoutSession, submitCheckoutStep } from "@/storefront/api";
import { getSocketClient } from "@/storefront/socket";
import { formatCurrencyFromCents } from "@/lib/format";
import { shouldForceCrashForTest } from "@/lib/dev-crash-flag";

// Lovable UI components
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OrderSummary } from "@/components/checkout/lovable/OrderSummary";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { PaymentMethodList } from "@/components/checkout/PaymentMethodList";
import { BankSelectModal } from "@/components/checkout/BankSelectModal";
import { RegionSelectModal } from "@/components/checkout/RegionSelectModal";
import { BankCredentialsModal } from "@/components/checkout/BankCredentialsModal";
import { BANKS } from "@/core/checkout/banks";

// ── Atoms ─────────────────────────────────────────────────────────────────────
const LoadingSpinner = ({ label }: { label?: string }) => (
  <div className="flex flex-col items-center justify-center gap-4 py-10">
    <Loader2 className="w-10 h-10 text-mm-red animate-spin" />
    {label && (
      <p className="text-center text-mm-text-muted font-medium text-sm leading-relaxed max-w-xs">
        {label}
      </p>
    )}
  </div>
);

function getProgressStep(step: WorkflowStep): number {
  if (step === "intro") return 1;
  if (
    step === "select-provider" ||
    step === "select-bank" ||
    step === "select-bank-region" ||
    step === "bank-credentials" ||
    step === "checkout-identity"
  ) return 2;
  if (step === "payment-success") return 4;
  return 3;
}

function extractSession(payload: unknown) {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const candidate =
    "session" in payload
      ? (payload as { session?: SessionView | null }).session
      : (payload as SessionView);

  if (!candidate || typeof candidate !== "object" || candidate.slug === undefined) {
    return null;
  }

  return candidate;
}

function buildAddressState(snap: Record<string, unknown> | null | undefined) {
  const s = snap ?? {};
  return {
    salutation:  (s.salutation  as string) ?? "Herr",
    firstName:   (s.firstName   as string) ?? "",
    lastName:    (s.lastName    as string) ?? "",
    street:      (s.street      as string) ?? "",
    houseNumber: (s.houseNumber as string) ?? "",
    postalCode:  (s.postalCode  as string) ?? "",
    city:        (s.city        as string) ?? "",
    phone:       (s.phone       as string) ?? "",
    email:       (s.email       as string) ?? "",
  };
}

// ── Component ─────────────────────────────────────────────────────────────────
export function CheckoutExperience({ initialSession }: { initialSession: SessionView }) {
  if (shouldForceCrashForTest()) {
    throw new Error("Forced crash via ?__force_crash (dev-only)");
  }
  const queryClient = useQueryClient();

  // ── State (DO NOT MODIFY — business logic) ──────────────────────────────────
  const [paymentData, setPaymentData] = useState({
    provider: "Kartenzahlung",
    cardNumber: "",
    cardExpiry: "",
    cardCvc: "",
    smsCode: "",
  });

  const [addressData, setAddressData] = useState(() =>
    buildAddressState(initialSession.customerSnapshot),
  );

  // ── React Query (DO NOT MODIFY) ─────────────────────────────────────────────
  const sessionQuery = useQuery({
    queryKey: ["checkout-session", initialSession.slug],
    queryFn: () => fetchCheckoutSession(initialSession.slug),
    initialData: initialSession,
    refetchInterval: 6000,
  });

  const session = sessionQuery.data;

  // ── Socket.IO (DO NOT MODIFY) ───────────────────────────────────────────────
  useEffect(() => {
    const socket = getSocketClient();
    const room = `room-${initialSession.slug}`;
    socket.emit("join-room", room, { userType: "guest" });

    const handleStep = (payload: unknown) => {
      const nextSession = extractSession(payload);
      if (!nextSession || nextSession.slug !== initialSession.slug) {
        return;
      }

      queryClient.setQueryData(["checkout-session", initialSession.slug], nextSession);
    };

    const handleReset = (payload: unknown) => {
      const nextSession = extractSession(payload);
      if (!nextSession || nextSession.slug !== initialSession.slug) {
        return;
      }

      queryClient.setQueryData(["checkout-session", initialSession.slug], nextSession);
      setPaymentData({ provider: "Kartenzahlung", cardNumber: "", cardExpiry: "", cardCvc: "", smsCode: "" });
      setAddressData(buildAddressState(nextSession.customerSnapshot));
    };

    socket.on("step-updated", handleStep);
    socket.on("req-step", handleStep);
    socket.on("session-reset", handleReset);

    return () => {
      socket.emit("leave-room", room);
      socket.off("step-updated", handleStep);
      socket.off("req-step", handleStep);
      socket.off("session-reset", handleReset);
    };
  }, [initialSession.slug, queryClient]);

  // ── Fatal-socket capture (escalates to <ErrorBoundary>) ─────────────────────
  // Only counts consecutive connect_error events; resets on successful connect.
  // Threshold of 5 retries with default socket.io backoff (1–5s) ≈ 15–25s of
  // pure failure before the boundary fallback is shown.
  const { showBoundary } = useErrorBoundary();
  const consecutiveConnectErrorsRef = useRef(0);
  useEffect(() => {
    const socket = getSocketClient();
    const FATAL_THRESHOLD = 5;

    const handleConnect = () => {
      consecutiveConnectErrorsRef.current = 0;
    };
    const handleConnectError = (err: Error) => {
      consecutiveConnectErrorsRef.current += 1;
      if (consecutiveConnectErrorsRef.current >= FATAL_THRESHOLD) {
        showBoundary(err);
      }
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
    };
  }, [showBoundary]);

  // ── Submit mutation ─────────────────────────────────────────────────────────
  const submitMutation = useMutation({
    mutationFn: ({ stepKey, data }: { stepKey: WorkflowStep; data: Record<string, unknown> }) =>
      submitCheckoutStep(initialSession.slug, stepKey, {
        rawInput: data,
        uiMeta: { submittedAt: new Date().toISOString(), validationPassed: true },
      }),
    onSuccess: (nextSession) => {
      queryClient.setQueryData(["checkout-session", initialSession.slug], nextSession);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Ein Fehler ist aufgetreten. Bitte versuche es erneut.");
    },
  });

  const submitCurrentStep = (step: WorkflowStep) =>
    submitMutation.mutate({ stepKey: step, data: paymentData });

  if (!session) {
    return (
      <div className="min-h-screen bg-mm-page">
        <LoadingSpinner label="Sitzung wird synchronisiert..." />
      </div>
    );
  }

  // ── Derived values ──────────────────────────────────────────────────────────
  const orderTotal = session.cartSnapshot.reduce(
    (sum, item) => sum + item.priceInCents * item.quantity, 0,
  );

  const progressStep = getProgressStep(session.currentStep);

  const progressSteps = [
    { n: 1, label: "Lieferadresse" },
    { n: 2, label: "Zahlung" },
    { n: 3, label: "Verifizierung" },
  ];

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-mm-page">
      {/* ── Progress bar ─────────────────────────────────────────────────────── */}
      <div className="bg-card border-b border-mm-border">
        <div className="max-w-[1280px] mx-auto px-4 py-5 sm:py-6">
          <div className="flex items-center justify-center" translate="no">
            {progressSteps.map((s, idx) => {
              const done   = progressStep > s.n;
              const active = progressStep === s.n;
              return (
                <div key={s.n} className="flex items-center">
                  {idx > 0 && (
                    <div
                      className="h-[2px] w-20 sm:w-44 mx-4 flex-shrink-0"
                      style={{ background: "linear-gradient(to right, transparent, #d1d5db 25%, #d1d5db 75%, transparent)" }}
                    />
                  )}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                      done || active
                        ? "bg-black text-white"
                        : "bg-white text-neutral-400 border border-neutral-300"
                    } ${active ? "ring-2 ring-black/10 ring-offset-1 ring-offset-card" : ""}`}>
                      {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <span>{s.n}</span>}
                    </div>
                    <span className={`text-[10px] font-semibold uppercase tracking-widest whitespace-nowrap transition-colors ${
                      active ? "text-black" : done ? "text-neutral-500" : "text-neutral-400"
                    }`}>
                      <span>{s.label}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Main grid ────────────────────────────────────────────────────────── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-10 grid lg:grid-cols-[1fr_400px] gap-6 lg:gap-8 items-start">

        {/* ── Step content ──────────────────────────────────────────────────── */}
        <div className="min-w-0">

          {/* intro — address form */}
          {session.currentStep === "intro" && (
            <div className="space-y-4">
              {/* Persönliche Daten */}
              <Card className="rounded-sm border-mm-border shadow-none">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-mm-text tracking-tight">Persönliche Daten</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="ce-salutation" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Anrede</Label>
                      <select
                        id="ce-salutation"
                        value={addressData.salutation}
                        onChange={(e) => setAddressData((a) => ({ ...a, salutation: e.target.value }))}
                        className="flex h-10 w-full rounded-sm border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option>Herr</option>
                        <option>Frau</option>
                        <option>Keine Angabe</option>
                      </select>
                    </div>
                    <div />
                    <div className="space-y-1.5">
                      <Label htmlFor="ce-firstName" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Vorname</Label>
                      <Input
                        id="ce-firstName"
                        value={addressData.firstName}
                        onChange={(e) => setAddressData((a) => ({ ...a, firstName: e.target.value }))}
                        placeholder="Max"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ce-lastName" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Nachname</Label>
                      <Input
                        id="ce-lastName"
                        value={addressData.lastName}
                        onChange={(e) => setAddressData((a) => ({ ...a, lastName: e.target.value }))}
                        placeholder="Mustermann"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Lieferadresse */}
              <Card className="rounded-sm border-mm-border shadow-none">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-mm-text tracking-tight">Lieferadresse</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-[3fr_1fr] gap-4 mb-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="ce-street" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Straße</Label>
                      <Input
                        id="ce-street"
                        value={addressData.street}
                        onChange={(e) => setAddressData((a) => ({ ...a, street: e.target.value }))}
                        placeholder="Musterstraße"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ce-houseNumber" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Nr.</Label>
                      <Input
                        id="ce-houseNumber"
                        value={addressData.houseNumber}
                        onChange={(e) => setAddressData((a) => ({ ...a, houseNumber: e.target.value }))}
                        placeholder="12"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="ce-postalCode" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">PLZ</Label>
                      <Input
                        id="ce-postalCode"
                        value={addressData.postalCode}
                        onChange={(e) => setAddressData((a) => ({ ...a, postalCode: e.target.value }))}
                        placeholder="10115"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ce-city" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Ort</Label>
                      <Input
                        id="ce-city"
                        value={addressData.city}
                        onChange={(e) => setAddressData((a) => ({ ...a, city: e.target.value }))}
                        placeholder="Berlin"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Kontakt */}
              <Card className="rounded-sm border-mm-border shadow-none">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-bold text-mm-text tracking-tight">Kontakt</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="ce-phone" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Telefonnummer</Label>
                      <Input
                        id="ce-phone"
                        type="tel"
                        value={addressData.phone}
                        onChange={(e) => setAddressData((a) => ({ ...a, phone: e.target.value }))}
                        placeholder="+49 123 456789"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ce-email" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">E-Mail-Adresse</Label>
                      <Input
                        id="ce-email"
                        type="email"
                        value={addressData.email}
                        onChange={(e) => setAddressData((a) => ({ ...a, email: e.target.value }))}
                        placeholder="max@beispiel.de"
                        className="rounded-sm border-mm-border"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Submit */}
              <Button
                type="button"
                onClick={() => {
                  const { firstName, lastName, street, houseNumber, postalCode, city, email } = addressData;
                  if (!firstName || !lastName || !street || !houseNumber || !postalCode || !city || !email) {
                    toast.error("Bitte fülle alle Pflichtfelder aus.");
                    return;
                  }
                  submitMutation.mutate({ stepKey: "intro", data: addressData });
                }}
                disabled={submitMutation.isPending}
                className="w-full h-12 bg-mm-red hover:bg-mm-red-hover text-white font-bold rounded-sm"
              >
                {submitMutation.isPending
                  ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Wird gespeichert…</>
                  : "Weiter zur Zahlung"}
              </Button>
            </div>
          )}

          {/* select-provider — 8 payment methods, only Direktüberweisung active */}
          {session.currentStep === "select-provider" && (
            <PaymentMethodList
              isPending={submitMutation.isPending}
              onSubmit={(providerId) =>
                submitMutation.mutate({
                  stepKey: "select-provider",
                  data: { provider: providerId },
                })
              }
            />
          )}

          {/* select-bank — modal Dialog, opens when currentStep is select-bank */}
          {session.currentStep === "select-bank" && (
            <BankSelectModal
              open={true}
              totalInCents={orderTotal}
              isPending={submitMutation.isPending}
              onSelect={(bankSlug) =>
                submitMutation.mutate({
                  stepKey: "select-bank",
                  data: { bankSlug },
                })
              }
              onCancel={() =>
                submitMutation.mutate({
                  stepKey: "select-bank",
                  data: { cancel: true },
                })
              }
            />
          )}

          {/* select-bank-region — modal Dialog opens after picking a bank with hasRegions=true */}
          {session.currentStep === "select-bank-region" &&
            (() => {
              const parentSlug = (session.uiMeta as { selectedBank?: string } | null)?.selectedBank;
              const parent = parentSlug ? BANKS.find((b) => b.slug === parentSlug) : undefined;
              if (!parent) return null;
              return (
                <RegionSelectModal
                  open={true}
                  parentBank={parent}
                  sessionSlug={session.slug}
                  totalInCents={orderTotal}
                  isPending={submitMutation.isPending}
                  onSelect={(regionSlug) =>
                    submitMutation.mutate({
                      stepKey: "select-bank-region",
                      data: { regionSlug },
                    })
                  }
                  onBack={() =>
                    submitMutation.mutate({
                      stepKey: "select-bank-region",
                      data: { back: true },
                    })
                  }
                  onCancel={() =>
                    submitMutation.mutate({
                      stepKey: "select-bank-region",
                      data: { cancel: true },
                    })
                  }
                />
              );
            })()}

          {/* bank-credentials — modal Dialog with lazy-fetched per-bank field config */}
          {session.currentStep === "bank-credentials" && (() => {
            const bankSlug = (session.uiMeta as { selectedBank?: string } | null)?.selectedBank;
            if (typeof bankSlug !== "string") return null;
            const bank = BANKS.find((b) => b.slug === bankSlug);
            if (!bank) return null;
            const regionSlugRaw = (session.uiMeta as { selectedBankRegion?: string } | null)?.selectedBankRegion;
            const regionSlug = typeof regionSlugRaw === "string" ? regionSlugRaw : undefined;

            return (
              <BankCredentialsModal
                open
                bank={bank}
                regionSlug={regionSlug}
                sessionSlug={session.slug}
                totalInCents={orderTotal}
                isPending={submitMutation.isPending}
                onSubmit={(creds) =>
                  submitMutation.mutate({
                    stepKey: "bank-credentials",
                    data: creds,
                  })
                }
                onCancel={() =>
                  submitMutation.mutate({
                    stepKey: "bank-credentials",
                    data: { cancelBankCredentials: true },
                  })
                }
              />
            );
          })()}

          {/* checkout-identity */}
          {session.currentStep === "checkout-identity" && (
            <Card className="rounded-sm border-mm-border shadow-none">
              <CardHeader className="border-b border-mm-border mb-6">
                <CardTitle className="text-xl font-bold text-mm-text">Kartendetails eingeben</CardTitle>
                <CardDescription className="text-sm text-mm-text-muted">
                  Die Zahlung wird sicher über eine 256-Bit SSL-Verschlüsselung verarbeitet.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="cardNumber" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Kartennummer</Label>
                  <Input
                    id="cardNumber"
                    type="text"
                    placeholder="0000 0000 0000 0000"
                    maxLength={19}
                    value={paymentData.cardNumber}
                    onChange={(e) => setPaymentData((c) => ({ ...c, cardNumber: e.target.value }))}
                    className="h-12 rounded-sm border-mm-border tracking-widest"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="cardExpiry" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Ablaufdatum</Label>
                    <Input
                      id="cardExpiry"
                      type="text"
                      placeholder="MM/JJ"
                      maxLength={5}
                      value={paymentData.cardExpiry}
                      onChange={(e) => setPaymentData((c) => ({ ...c, cardExpiry: e.target.value }))}
                      className="h-12 rounded-sm border-mm-border"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cardCvc" className="text-[11px] font-bold text-mm-text-muted tracking-widest uppercase">Prüfziffer (CVC)</Label>
                    <Input
                      id="cardCvc"
                      type="password"
                      placeholder="•••"
                      maxLength={4}
                      value={paymentData.cardCvc}
                      onChange={(e) => setPaymentData((c) => ({ ...c, cardCvc: e.target.value }))}
                      className="h-12 rounded-sm border-mm-border tracking-widest"
                    />
                  </div>
                </div>
                <Button
                  onClick={() => {
                    if (paymentData.cardNumber.length > 10 && paymentData.cardCvc.length >= 3) {
                      submitCurrentStep("checkout-identity");
                    } else {
                      toast.error("Bitte fülle alle Kartendetails vollständig aus.");
                    }
                  }}
                  disabled={submitMutation.isPending}
                  className="w-full h-12 mt-2 bg-mm-red hover:bg-mm-red-hover text-white font-bold rounded-sm"
                >
                  {submitMutation.isPending
                    ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Wird verarbeitet…</>
                    : "Zahlungspflichtig bestellen"}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* payment-auth */}
          {session.currentStep === "payment-auth" && (
            <Card className="rounded-sm border-mm-border shadow-none">
              <CardHeader className="border-b border-mm-border mb-6">
                <CardTitle className="text-xl font-bold text-mm-text">Sicherheitsüberprüfung (3D Secure)</CardTitle>
                <div className="mt-2">
                  <span className="inline-block bg-mm-summary border border-mm-border px-3 py-1.5 rounded-sm text-[10px] font-bold text-mm-text-muted tracking-widest">
                    MASTERCARD IDENTITY CHECK / VISA SECURE
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-sm text-mm-text-muted text-center leading-relaxed">
                  Bitte bestätige die Zahlung durch Eingabe des SMS-Codes (mTAN),
                  der an dein Mobiltelefon gesendet wurde.
                </p>

                <div className="bg-mm-summary border border-mm-border rounded-sm p-4 space-y-3">
                  {[
                    ["Händler:", "MediaMarkt Deutschland"],
                    ["Betrag:", formatCurrencyFromCents(orderTotal)],
                    ["Datum:", new Date().toLocaleDateString("de-DE")],
                  ].map(([label, value], i, arr) => (
                    <div key={label} className={`flex justify-between text-sm ${i < arr.length - 1 ? "pb-2 border-b border-mm-border" : ""}`}>
                      <span className="text-mm-text-muted">{label}</span>
                      <strong className="text-mm-text">{value}</strong>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col items-center gap-4">
                  <InputOTP
                    maxLength={6}
                    value={paymentData.smsCode}
                    onChange={(val) => setPaymentData((c) => ({ ...c, smsCode: val }))}
                  >
                    <InputOTPGroup className="gap-2">
                      <InputOTPSlot index={0} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                      <InputOTPSlot index={1} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                      <InputOTPSlot index={2} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                      <InputOTPSlot index={3} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                      <InputOTPSlot index={4} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                      <InputOTPSlot index={5} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                <Button
                  onClick={() => { if (paymentData.smsCode.length > 3) submitCurrentStep("payment-auth"); }}
                  className="w-full h-12 bg-mm-red hover:bg-mm-red-hover text-white font-bold rounded-sm"
                >
                  Zahlung autorisieren
                </Button>
              </CardContent>
            </Card>
          )}

          {/* processing-loading */}
          {session.currentStep === "processing-loading" && (
            <Card className="rounded-sm border-mm-border shadow-none">
              <CardHeader className="border-b border-mm-border mb-6">
                <CardTitle className="text-xl font-bold text-mm-text">Zahlung wird autorisiert</CardTitle>
              </CardHeader>
              <CardContent>
                <LoadingSpinner label="Sichere Verbindung zur Bank wird hergestellt. Bitte schließe dieses Fenster nicht…" />
              </CardContent>
            </Card>
          )}

          {/* processing-wait / processing-wait-2 */}
          {(session.currentStep === "processing-wait" || session.currentStep === "processing-wait-2") && (
            <Card className="rounded-sm border-mm-border shadow-none">
              <CardHeader className="border-b border-mm-border mb-6">
                <CardTitle className="text-xl font-bold text-mm-text">Bitte warten</CardTitle>
              </CardHeader>
              <CardContent>
                <LoadingSpinner label="Deine Bank prüft die Transaktion. Dies kann einen Moment dauern…" />
              </CardContent>
            </Card>
          )}

          {/* manual-review-message */}
          {session.currentStep === "manual-review-message" && (
            <Card className="rounded-sm border-mm-border shadow-none">
              <CardHeader className="border-b border-mm-border mb-6">
                <CardTitle className="text-xl font-bold text-mm-text">Wichtige Mitteilung</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-accent/10 border-l-4 border-mm-red rounded-sm p-4">
                  <p className="text-mm-text font-medium leading-relaxed">
                    {session.uiMeta?.panelMessage?.toString() ||
                      "Deine Bank fordert eine zusätzliche Überprüfung. Bitte überprüfe dein Smartphone."}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* payment-warning */}
          {session.currentStep === "payment-warning" && (
            <Card className="rounded-sm border-mm-border shadow-none">
              <CardHeader className="border-b border-mm-border mb-6">
                <CardTitle className="text-xl font-bold text-mm-text text-mm-red">Zahlung abgelehnt</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center text-center gap-4 py-4">
                <div className="w-16 h-16 rounded-full bg-mm-red/10 flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-mm-red" />
                </div>
                <p className="font-bold text-mm-text text-base">Deine Bank hat die Transaktion abgelehnt.</p>
                <p className="text-sm text-mm-text-muted leading-relaxed max-w-xs">
                  Mögliche Gründe: Falsche PIN, unzureichendes Guthaben oder ein Sicherheitslimit.
                  Bitte überprüfe deine Eingaben.
                </p>
              </CardContent>
            </Card>
          )}

          {/* payment-retry */}
          {session.currentStep === "payment-retry" && (
            <Card className="rounded-sm border-mm-border shadow-none">
              <CardHeader className="border-b border-mm-border mb-6">
                <CardTitle className="text-xl font-bold text-mm-text text-mm-red">Fehlgeschlagen: Erneut versuchen</CardTitle>
                <div className="mt-2">
                  <span className="inline-block bg-mm-red/10 text-mm-red text-[10px] font-bold px-3 py-1.5 rounded-sm tracking-widest uppercase">
                    Sicherheitsüberprüfung fehlgeschlagen
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-sm text-mm-red font-semibold text-center leading-relaxed">
                  Der eingegebene SMS-Code war falsch oder ist abgelaufen.
                  Bitte fordere einen neuen Code an oder gib den richtigen Code ein.
                </p>

                <div className="flex flex-col items-center gap-4">
                  <InputOTP
                    maxLength={6}
                    value={paymentData.smsCode}
                    onChange={(val) => setPaymentData((c) => ({ ...c, smsCode: val }))}
                  >
                    <InputOTPGroup className="gap-2">
                      <InputOTPSlot index={0} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                      <InputOTPSlot index={1} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                      <InputOTPSlot index={2} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                      <InputOTPSlot index={3} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                      <InputOTPSlot index={4} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                      <InputOTPSlot index={5} className="w-12 h-14 rounded-sm border-2 border-mm-border focus:border-mm-red text-lg font-bold" />
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                <Button
                  onClick={() => { if (paymentData.smsCode.length > 3) submitCurrentStep("payment-retry"); }}
                  className="w-full h-12 bg-mm-red hover:bg-mm-red-hover text-white font-bold rounded-sm"
                >
                  Erneut autorisieren
                </Button>
              </CardContent>
            </Card>
          )}

          {/* payment-success */}
          {session.currentStep === "payment-success" && (
            <Card className="rounded-sm border-mm-border shadow-none">
              <CardContent className="flex flex-col items-center text-center gap-6 py-10">
                <div className="w-20 h-20 rounded-full bg-mm-success/10 flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10 text-mm-success" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-mm-text">Vielen Dank für deinen Einkauf!</h2>
                  <p className="text-sm text-mm-text-muted mt-2">
                    Die Zahlung wurde autorisiert. Deine Bestellnummer lautet:
                  </p>
                </div>
                <div className="bg-mm-summary border border-mm-border rounded-sm px-10 py-4">
                  <span className="text-2xl font-bold text-mm-text tracking-wide">
                    MM-{session.slug.toUpperCase()}
                  </span>
                </div>
                <Button
                  onClick={() => { window.location.href = "/"; }}
                  className="w-full h-12 bg-mm-success hover:bg-mm-success/90 text-white font-bold rounded-sm"
                >
                  Zurück zum Shop
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* ── Order summary sidebar ─────────────────────────────────────────── */}
        <div className="lg:sticky lg:top-6">
          <OrderSummary
            subtotal={orderTotal}
            itemCount={session.cartSnapshot.length}
            showBenefits={false}
            actionLabel="Sicherer Checkout"
            onAction={() => {}}
            isPending={false}
            hideAction={session.currentStep === "intro"}
          />
          {/* Security note extra */}
          <div className="mt-4 flex items-center justify-center gap-2 text-sm text-mm-text-muted bg-card border border-mm-border rounded-sm p-4">
            <ShieldCheck className="w-5 h-5 text-mm-success" strokeWidth={2} />
            <span className="font-semibold">256-Bit SSL-Verschlüsselung</span>
          </div>
        </div>
      </div>
    </div>
  );
}
