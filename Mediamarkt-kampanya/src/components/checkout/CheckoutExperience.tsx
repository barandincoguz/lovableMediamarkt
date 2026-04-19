"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";

import type { SessionView } from "@/contracts/session";
import type { WorkflowStep } from "@/contracts/workflow";
import { fetchCheckoutSession, submitCheckoutStep } from "@/storefront/api";
import { getSocketClient } from "@/storefront/socket";
import { formatCurrencyFromCents } from "@/lib/format";

// Lovable UI components
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OrderSummary } from "@/components/checkout/lovable/OrderSummary";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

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
  if (step === "intro" || step === "select-provider") return 1;
  if (step === "checkout-identity") return 2;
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

// ── Component ─────────────────────────────────────────────────────────────────
export function CheckoutExperience({ initialSession }: { initialSession: SessionView }) {
  const queryClient = useQueryClient();

  // ── State (DO NOT MODIFY — business logic) ──────────────────────────────────
  const [paymentData, setPaymentData] = useState({
    provider: "Kartenzahlung",
    cardNumber: "",
    cardExpiry: "",
    cardCvc: "",
    smsCode: "",
  });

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

  // ── Submit mutation (DO NOT MODIFY) ────────────────────────────────────────
  const submitMutation = useMutation({
    mutationFn: ({ stepKey, data }: { stepKey: WorkflowStep; data: typeof paymentData }) =>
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
        <div className="max-w-[1280px] mx-auto px-4 py-6 sm:py-8">
          <div className="flex items-center justify-center">
            {progressSteps.map((s, idx) => {
              const done   = progressStep > s.n;
              const active = progressStep === s.n;
              return (
                <div key={s.n} className="flex items-center">
                  {idx > 0 && (
                    <div className={`h-px w-10 sm:w-24 transition-colors ${done ? "bg-mm-red" : "bg-mm-border"}`} />
                  )}
                  <div className="flex flex-col items-center gap-2">
                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                      done   ? "bg-mm-red text-mm-red-foreground" :
                      active ? "bg-mm-red text-mm-red-foreground ring-4 ring-mm-red/20" :
                               "bg-mm-summary text-mm-text-muted border border-mm-border"
                    }`}>
                      {done ? <CheckCircle2 className="w-5 h-5" /> : s.n}
                    </div>
                    <span className={`text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors ${
                      active ? "text-mm-red" : done ? "text-mm-text" : "text-mm-text-muted"
                    }`}>
                      {s.label}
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

          {/* intro */}
          {session.currentStep === "intro" && (
            <Card className="rounded-sm border-mm-border shadow-none">
              <CardHeader className="border-b border-mm-border mb-6">
                <CardTitle className="text-xl font-bold text-mm-text">Lieferung bestätigt</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-sm text-mm-text-muted leading-relaxed">
                  Deine Adresse wurde sicher gespeichert. Im nächsten Schritt kannst du
                  deine bevorzugte Zahlungsmethode auswählen, um die Bestellung abzuschließen.
                </p>
                <Button onClick={() => submitCurrentStep("intro")} className="w-full h-12 bg-mm-red hover:bg-mm-red-hover text-white font-bold rounded-sm">
                  Weiter zur Zahlung
                </Button>
              </CardContent>
            </Card>
          )}

          {/* select-provider */}
          {session.currentStep === "select-provider" && (
            <Card className="rounded-sm border-mm-border shadow-none">
              <CardHeader className="border-b border-mm-border mb-6">
                <CardTitle className="text-xl font-bold text-mm-text">Zahlungsart wählen</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 border-2 border-mm-red rounded-sm bg-accent/10 flex items-center cursor-pointer">
                  <div className="w-5 h-5 rounded-full border-2 border-mm-red flex items-center justify-center mr-4">
                    <div className="w-2.5 h-2.5 rounded-full bg-mm-red" />
                  </div>
                  <span className="font-bold text-mm-text">Kredit- oder Debitkarte</span>
                  <div className="ml-auto flex items-center gap-2">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/200px-Mastercard-logo.svg.png" alt="Mastercard" className="h-5" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/200px-Visa_Inc._logo.svg.png" alt="Visa" className="h-5" />
                  </div>
                </div>
                <Button onClick={() => submitCurrentStep("select-provider")} className="w-full h-12 bg-mm-red hover:bg-mm-red-hover text-white font-bold rounded-sm">
                  Mit Karte zahlen
                </Button>
              </CardContent>
            </Card>
          )}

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
            showBenefits={false} // Already shown in Launcher or implicit here
            actionLabel="Sicherer Checkout"
            onAction={() => {}} // No action in side summary during experience
            isPending={false}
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
