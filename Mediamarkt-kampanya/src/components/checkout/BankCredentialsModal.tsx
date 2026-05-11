"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, EyeOff, Lock, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { type Bank } from "@/core/checkout/banks";
import { BankIcon } from "@/components/checkout/bank-logos";
import { formatCurrencyFromCents } from "@/lib/format";
import { PSPFooter } from "@/components/checkout/PSPFooter";

// Mirror server-side types (kept loose since server-only module
// can't be imported directly).
interface FieldConfig {
  key: string;
  label: string;
  type: "text" | "password";
  hint?: string;
}

interface ConfigResponse {
  config: { headerVariant: "anmelden" | "verbinden"; fields: FieldConfig[] };
  headerCopy: { title: string; subtext: string };
  trustCard: { title: string; body: string };
  bankDisplayName: string;
}

interface BankCredentialsModalProps {
  open: boolean;
  bank: Bank;
  regionSlug?: string;
  sessionSlug: string;
  totalInCents: number;
  onSubmit: (credentials: Record<string, string>) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function BankCredentialsModal({
  open,
  bank,
  regionSlug,
  sessionSlug,
  totalInCents,
  onSubmit,
  onCancel,
  isPending,
}: BankCredentialsModalProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [revealedFields, setRevealedFields] = useState<Set<string>>(
    new Set(),
  );

  const { data, isLoading, isError, refetch } = useQuery<ConfigResponse>({
    queryKey: [
      "credentials-config",
      sessionSlug,
      bank.slug,
      regionSlug ?? null,
    ],
    queryFn: async ({ signal }) => {
      const res = await fetch(
        `/api/checkout-sessions/${sessionSlug}/credentials-config`,
        { signal },
      );
      if (!res.ok) throw new Error("Failed to load credentials config");
      return res.json();
    },
    staleTime: Infinity,
  });

  function toggleReveal(key: string) {
    setRevealedFields((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    onSubmit(values);
  }

  const allFilled =
    data?.config.fields.every((f) => values[f.key]?.trim()) ?? false;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <DialogContent
        data-testid="bank-credentials-modal"
        className="max-w-md w-full p-0 gap-0 [&>button]:hidden"
      >
        {/* X close — full cancel = "Ändern" path B */}
        <div className="flex items-center justify-between border-b px-5 py-3">
          <button
            type="button"
            onClick={onCancel}
            data-testid="bank-credentials-close"
            aria-label="Schließen"
            className="ml-auto text-mm-text-muted hover:text-mm-text"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
          {/* Amount header */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-mm-text-muted">
              Sie zahlen{" "}
              <span className="font-bold text-mm-text">
                {formatCurrencyFromCents(totalInCents)}
              </span>{" "}
              an MMS E-Commerce GmbH
            </span>
          </div>

          {/* Loading skeleton */}
          {isLoading && (
            <>
              <div className="h-6 bg-mm-summary animate-pulse rounded" />
              <div className="h-12 bg-mm-summary animate-pulse rounded" />
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-16 bg-mm-summary animate-pulse rounded"
                />
              ))}
              <div className="h-16 bg-mm-summary animate-pulse rounded" />
            </>
          )}

          {/* Error state */}
          {isError && (
            <div
              data-testid="bank-credentials-error"
              className="text-sm text-mm-red space-y-2"
            >
              <p>Konfiguration konnte nicht geladen werden.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="underline hover:text-mm-text"
              >
                Erneut versuchen
              </button>
            </div>
          )}

          {data && (
            <>
              {/* Title — variant-based */}
              <DialogTitle className="text-xl font-bold text-mm-text leading-tight">
                {data.headerCopy.title}
              </DialogTitle>

              {/* Subtext — variant-based */}
              <p className="text-sm text-mm-text-muted">
                {data.headerCopy.subtext}
              </p>

              {/* Bank chip — NOT a heading (avoid getByRole collision) */}
              <div
                data-testid="bank-credentials-bank-chip"
                className="flex items-center gap-3 border rounded-sm p-3"
              >
                <BankIcon icon={bank.icon} />
                <span className="flex-1 font-medium text-mm-text">
                  {data.bankDisplayName}
                </span>
                <button
                  type="button"
                  onClick={onCancel}
                  data-testid="bank-credentials-change"
                  className="text-sm underline text-mm-text-muted hover:text-mm-text"
                >
                  Ändern
                </button>
              </div>

              {/* Fields */}
              {data.config.fields.map((field) => {
                const revealed = revealedFields.has(field.key);
                return (
                  <div key={field.key} className="space-y-1">
                    <label className="text-sm font-medium text-mm-text">
                      {field.label}
                    </label>
                    <div className="relative">
                      <Input
                        data-testid={`bank-credentials-field-${field.key}`}
                        type={
                          field.type === "password" && !revealed
                            ? "password"
                            : "text"
                        }
                        value={values[field.key] ?? ""}
                        onChange={(e) =>
                          setValues((v) => ({
                            ...v,
                            [field.key]: e.target.value,
                          }))
                        }
                        disabled={isPending}
                        className={field.type === "password" ? "pr-10" : ""}
                      />
                      {field.type === "password" && (
                        <button
                          type="button"
                          onClick={() => toggleReveal(field.key)}
                          data-testid={`bank-credentials-toggle-${field.key}`}
                          aria-label={revealed ? "Verbergen" : "Anzeigen"}
                          aria-pressed={revealed}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-mm-text-muted hover:text-mm-text"
                        >
                          {revealed ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                    {field.hint && (
                      <p className="text-xs text-mm-text-muted">
                        {field.hint}
                      </p>
                    )}
                  </div>
                );
              })}

              {/* Trust card */}
              <div className="flex items-start gap-3 border rounded-sm p-3 bg-mm-summary">
                <Lock
                  className="h-5 w-5 text-mm-text-muted flex-shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-sm">
                  <div className="font-bold text-mm-text">
                    {data.trustCard.title}
                  </div>
                  <div className="text-mm-text-muted mt-1">
                    {data.trustCard.body}
                  </div>
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                data-testid="bank-credentials-submit"
                disabled={!allFilled || isPending}
                className="w-full"
              >
                Weiter
              </Button>
            </>
          )}

          {/* Footer */}
          <PSPFooter />
        </form>
      </DialogContent>
    </Dialog>
  );
}
