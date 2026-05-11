"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BankIcon } from "@/components/checkout/bank-logos";
import type { Bank } from "@/core/checkout/banks";
import type { BankBranding } from "@/contracts/bank-branding";

interface FieldConfig {
  key: string;
  label: string;
  type: "text" | "password";
  hint?: string;
}

interface Config {
  headerVariant: "anmelden" | "verbinden";
  fields: FieldConfig[];
}

export function BrandedFormPanel({
  bank,
  bankDisplayName,
  config,
  branding,
  onSubmit,
  onCancel,
  isPending,
}: {
  bank: Bank;
  bankDisplayName: string;
  config: Config;
  branding: BankBranding;
  onSubmit: (creds: Record<string, string>) => void;
  onCancel: () => void;
  isPending?: boolean;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [revealedFields, setRevealedFields] = useState<Set<string>>(new Set());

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
    onSubmit(values);
  }

  const allFilled = config.fields.every((f) => values[f.key]?.trim());

  return (
    <form onSubmit={handleSubmit} data-testid="bank-branded-form-panel" className="space-y-4">
      <div
        data-testid="bank-credentials-bank-chip"
        className="flex items-center gap-3 border border-mm-border rounded-sm p-3 bg-white"
      >
        <BankIcon icon={bank.icon} />
        <span className="flex-1 font-medium text-mm-text">{bankDisplayName}</span>
        <button
          type="button"
          onClick={onCancel}
          data-testid="bank-credentials-change"
          className="text-sm underline text-mm-text-muted hover:text-mm-text"
        >
          Ändern
        </button>
      </div>

      {config.fields.map((field) => {
        const revealed = revealedFields.has(field.key);
        return (
          <div key={field.key} className="space-y-1">
            <label className="text-sm font-medium text-mm-text">{field.label}</label>
            <div className="relative">
              <Input
                data-testid={`bank-credentials-field-${field.key}`}
                type={field.type === "password" && !revealed ? "password" : "text"}
                value={values[field.key] ?? ""}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [field.key]: e.target.value }))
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
              <p className="text-xs text-mm-text-muted leading-snug">{field.hint}</p>
            )}
          </div>
        );
      })}

      <Button
        type="submit"
        data-testid="bank-credentials-submit"
        disabled={!allFilled || isPending}
        className="w-full"
        style={{
          backgroundColor: branding.palette.ctaBackground,
          color: branding.palette.ctaText ?? "#ffffff",
        }}
      >
        {branding.ctaLabel}
      </Button>
    </form>
  );
}
