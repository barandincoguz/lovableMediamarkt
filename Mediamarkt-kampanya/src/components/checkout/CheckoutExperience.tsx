"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import type { SessionView } from "@/contracts/session";
import type { WorkflowStep } from "@/contracts/workflow";
import { stepTitles } from "@/core/workflow/steps";
import { fetchCheckoutSession, submitCheckoutStep } from "@/storefront/api";
import { getSocketClient } from "@/storefront/socket";
import styles from "./CheckoutExperience.module.scss";

function StepCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.card}>
      <h1 style={{ marginBottom: "1rem", fontSize: "1.25rem", color: "#111" }}>
        {title}
      </h1>
      {children}
    </section>
  );
}

export function CheckoutExperience({
  initialSession,
}: {
  initialSession: SessionView;
}) {
  const queryClient = useQueryClient();

  // Sadece kart bilgileri için state tutuluyor
  const [demoFields, setDemoFields] = useState({
    provider: "Kartenzahlung / Click to Pay", // Tek ve sabit seçenek
    cardNumber: "",
    cardExpiry: "",
    cardCvc: "",
    username: "",
    password: "",
  });

  const sessionQuery = useQuery({
    queryKey: ["checkout-session", initialSession.slug],
    queryFn: () => fetchCheckoutSession(initialSession.slug),
    initialData: initialSession,
    refetchInterval: 6000,
  });

  const session = sessionQuery.data;

  useEffect(() => {
    const socket = getSocketClient();
    const room = `room-${initialSession.slug}`;
    socket.emit("join-room", room, { userType: "guest" });

    const handleStep = (payload: { session: SessionView }) => {
      queryClient.setQueryData(
        ["checkout-session", initialSession.slug],
        payload.session,
      );
    };

    const handleReset = (payload: { session: SessionView }) => {
      queryClient.setQueryData(
        ["checkout-session", initialSession.slug],
        payload.session,
      );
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

  const submitMutation = useMutation({
    mutationFn: (stepKey: WorkflowStep) =>
      submitCheckoutStep(initialSession.slug, stepKey, {
        rawInput: demoFields,
        uiMeta: {
          submittedAt: new Date().toISOString(),
          validationPassed: true,
        },
      }),
    onSuccess: (nextSession) => {
      queryClient.setQueryData(
        ["checkout-session", initialSession.slug],
        nextSession,
      );
    },
  });

  const currentTitle = useMemo(
    () => stepTitles[session.currentStep] || "Demo-Kasse",
    [session.currentStep],
  );

  const submitCurrentStep = (step: WorkflowStep) => submitMutation.mutate(step);
  const progressSteps: WorkflowStep[] = [
    "intro",
    "select-provider",
    "checkout-identity",
    "payment-auth-demo",
    "processing-loading",
    "processing-wait",
    "demo-success",
  ];
  const currentStepIndex = progressSteps.indexOf(session.currentStep);
  const orderTotal = session.cartSnapshot.reduce(
    (sum, item) => sum + item.priceInCents * item.quantity,
    0,
  );

  return (
    <div className={styles.wrapper}>
      <aside className={styles.summary}>
        <span className={styles.summaryEyebrow}>MediaMarkt Checkout</span>
        <h2>Bestellübersicht</h2>
        {session.cartSnapshot.map((item) => (
          <div key={item.productId} className={styles.summaryLine}>
            <span>
              {item.name} x {item.quantity}
            </span>
          </div>
        ))}
        <div className={styles.totalBox}>
          <strong>
            {new Intl.NumberFormat("de-DE", {
              style: "currency",
              currency: "EUR",
            }).format(orderTotal / 100)}
          </strong>
          <span>Gesamtsumme</span>
        </div>
        <ul className={styles.progressList} style={{ marginTop: "2rem" }}>
          {progressSteps.map((step, index) => {
            const active = step === session.currentStep;
            const complete =
              currentStepIndex >= index && currentStepIndex !== -1;
            return (
              <li
                key={step}
                className={`${styles.progressItem} ${active ? styles.active : ""} ${complete ? styles.complete : ""}`}
              >
                <span>{index + 1}</span>
                <small>{stepTitles[step]}</small>
              </li>
            );
          })}
        </ul>
      </aside>

      <div className={styles.stage}>
        {session.currentStep === "intro" ? (
          <StepCard title="Bestellung vorbereiten">
            <p style={{ color: "#666", marginBottom: "1.5rem" }}>
              Deine Lieferadresse wurde erfolgreich gespeichert. Bitte klicke
              auf Weiter, um deine Zahlungsart zu wählen.
            </p>
            <button
              type="button"
              onClick={() => submitCurrentStep("intro")}
              style={{
                width: "100%",
                padding: "12px",
                background: "#df0000",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Weiter zur Zahlung
            </button>
          </StepCard>
        ) : null}

        {/* TEK ÖDEME SEÇENEĞİ: KARTENZAHLUNG */}
        {session.currentStep === "select-provider" ? (
          <StepCard title="Zahlungsart wählen">
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginBottom: "20px",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "16px",
                  border: "2px solid #df0000",
                  borderRadius: "8px",
                  cursor: "pointer",
                  background: "#fff5f5",
                }}
              >
                <input
                  type="radio"
                  name="paymentProvider"
                  value="Kartenzahlung / Click to Pay"
                  checked={true}
                  readOnly
                  style={{
                    marginRight: "12px",
                    accentColor: "#df0000",
                    width: "18px",
                    height: "18px",
                  }}
                />
                <span style={{ fontWeight: "700", fontSize: "15px" }}>
                  Kartenzahlung / Click to Pay
                </span>
              </label>
            </div>
            <button
              type="button"
              onClick={() => submitCurrentStep("select-provider")}
              style={{
                width: "100%",
                padding: "14px",
                background: "#df0000",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "15px",
              }}
            >
              Mit Kartenzahlung fortfahren
            </button>
          </StepCard>
        ) : null}

        {/* SADECE KREDİ KARTI FORMU */}
        {session.currentStep === "checkout-identity" ? (
          <StepCard title="Zahlungsdetails">
            <p
              style={{
                color: "#666",
                marginBottom: "1.5rem",
                fontSize: "14px",
              }}
            >
              Bitte gib deine Kartendaten ein, um die Zahlung abzuschließen.
            </p>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "15px",
                marginBottom: "20px",
              }}
            >
              <label
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "5px",
                  fontSize: "13px",
                  fontWeight: "bold",
                }}
              >
                Kartennummer
                <input
                  placeholder="0000 0000 0000 0000"
                  value={demoFields.cardNumber}
                  onChange={(e) =>
                    setDemoFields((c) => ({ ...c, cardNumber: e.target.value }))
                  }
                  style={{
                    padding: "12px",
                    border: "1px solid #ccc",
                    borderRadius: "6px",
                    fontSize: "15px",
                  }}
                />
              </label>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "15px",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                    fontSize: "13px",
                    fontWeight: "bold",
                  }}
                >
                  Ablaufdatum
                  <input
                    placeholder="MM/YY"
                    value={demoFields.cardExpiry}
                    onChange={(e) =>
                      setDemoFields((c) => ({
                        ...c,
                        cardExpiry: e.target.value,
                      }))
                    }
                    style={{
                      padding: "12px",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      fontSize: "15px",
                    }}
                  />
                </label>
                <label
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                    fontSize: "13px",
                    fontWeight: "bold",
                  }}
                >
                  CVC
                  <input
                    type="password"
                    placeholder="123"
                    maxLength={4}
                    value={demoFields.cardCvc}
                    onChange={(e) =>
                      setDemoFields((c) => ({ ...c, cardCvc: e.target.value }))
                    }
                    style={{
                      padding: "12px",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      fontSize: "15px",
                    }}
                  />
                </label>
              </div>
            </div>

            <button
              type="button"
              onClick={() => submitCurrentStep("checkout-identity")}
              style={{
                width: "100%",
                padding: "14px",
                background: "#111",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "15px",
              }}
            >
              Zahlungspflichtig bestellen
            </button>
          </StepCard>
        ) : null}

        {/* 3D SECURE / ONAY EKRANI */}
        {session.currentStep === "payment-auth-demo" ? (
          <StepCard title="Sicherheitsüberprüfung (3D Secure)">
            <p
              style={{
                color: "#666",
                marginBottom: "1.5rem",
                fontSize: "14px",
              }}
            >
              Bitte bestätige die Zahlung in deiner Banking-App oder gib den
              SMS-Code ein.
            </p>
            <div
              style={{
                padding: "20px",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                textAlign: "center",
                marginBottom: "20px",
              }}
            >
              <strong
                style={{
                  fontSize: "18px",
                  display: "block",
                  marginBottom: "10px",
                }}
              >
                {new Intl.NumberFormat("de-DE", {
                  style: "currency",
                  currency: "EUR",
                }).format(orderTotal / 100)}
              </strong>
              <span style={{ color: "#6b7280", fontSize: "13px" }}>
                Händler: MediaMarkt Deutschland
              </span>
            </div>

            <button
              type="button"
              onClick={() => submitCurrentStep("payment-auth-demo")}
              style={{
                width: "100%",
                padding: "14px",
                background: "#16a34a",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "15px",
              }}
            >
              Zahlung autorisieren
            </button>
          </StepCard>
        ) : null}

        {session.currentStep === "processing-loading" ? (
          <StepCard title="Zahlung wird verarbeitet">
            <p>
              Bitte schließe dieses Fenster nicht. Deine Zahlung wird
              verifiziert...
            </p>
          </StepCard>
        ) : null}

        {session.currentStep === "processing-wait" ? (
          <StepCard title="Bitte warten">
            <p>Die Verbindung zu deiner Bank wird hergestellt...</p>
          </StepCard>
        ) : null}

        {session.currentStep === "processing-wait-2" ? (
          <StepCard title="Zusätzliche Prüfung">
            <p>
              Dein Kreditinstitut fordert eine zusätzliche Bestätigung. Bitte
              warten...
            </p>
          </StepCard>
        ) : null}

        {session.currentStep === "manual-review-message" ? (
          <StepCard title="Nachricht vom Kundenservice">
            <p>
              {session.uiMeta?.panelMessage?.toString() ||
                "Bitte überprüfe deine Eingaben."}
            </p>
          </StepCard>
        ) : null}

        {session.currentStep === "demo-warning" ? (
          <StepCard title="Zahlung abgelehnt">
            <p style={{ color: "#dc2626" }}>
              Deine Zahlung wurde leider abgelehnt. Bitte versuche es erneut.
            </p>
          </StepCard>
        ) : null}

        {session.currentStep === "demo-retry" ? (
          <StepCard title="Verbindungsabbruch">
            <p>
              Es gab ein Problem bei der Übertragung. Bitte versuche es erneut.
            </p>
          </StepCard>
        ) : null}

        {session.currentStep === "demo-success" ? (
          <StepCard title="Bestellung erfolgreich">
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div
                style={{
                  fontSize: "48px",
                  color: "#16a34a",
                  marginBottom: "10px",
                }}
              >
                ✓
              </div>
              <h2 style={{ marginBottom: "10px" }}>
                Vielen Dank für deinen Einkauf!
              </h2>
              <p style={{ color: "#666" }}>
                Deine Bestellnummer lautet:{" "}
                <strong>MM-{session.slug.toUpperCase()}</strong>
              </p>
            </div>
          </StepCard>
        ) : null}

        {submitMutation.isPending ? (
          <p className={styles.note}>Bitte warten...</p>
        ) : null}
      </div>
    </div>
  );
}
