"use client";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { Bank } from "@/core/checkout/banks";
import type { BankBranding } from "@/contracts/bank-branding";
import { formatCurrencyFromCents } from "@/lib/format";
import { PSPFooter } from "@/components/checkout/PSPFooter";

import { BrandedHeader } from "./BrandedHeader";
import { BrandedInfoBanner } from "./BrandedInfoBanner";
import { BrandedFormPanel } from "./BrandedFormPanel";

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
  branding: BankBranding;
}

interface BankBrandedLoginProps {
  bank: Bank;
  regionSlug?: string;
  sessionSlug: string;
  totalInCents: number;
  onSubmit: (credentials: Record<string, string>) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function BankBrandedLogin({
  bank,
  regionSlug,
  sessionSlug,
  totalInCents,
  onSubmit,
  onCancel,
  isPending,
}: BankBrandedLoginProps) {
  const { data, isLoading, isError, refetch } = useQuery<ConfigResponse>({
    queryKey: ["credentials-config", sessionSlug, bank.slug, regionSlug ?? null],
    queryFn: async ({ signal }) => {
      const res = await fetch(
        `/api/checkout-sessions/${sessionSlug}/credentials-config`,
        { signal },
      );
      if (!res.ok) throw new Error("Failed to load credentials config");
      return res.json();
    },
    staleTime: Infinity,
    retry: false,
  });

  return (
    <Dialog open onOpenChange={(next) => !next && onCancel()}>
      <DialogContent
        data-testid="bank-branded-login"
        className="max-w-md w-full p-0 gap-0 [&>button]:hidden"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between border-b px-5 py-3">
          <button
            type="button"
            onClick={onCancel}
            data-testid="bank-branded-close"
            aria-label="Schließen"
            className="ml-auto text-mm-text-muted hover:text-mm-text"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* MMS amount banner */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-mm-text-muted">
              Sie zahlen <span className="font-bold text-mm-text">{formatCurrencyFromCents(totalInCents)}</span> an MMS E-Commerce GmbH
            </span>
          </div>

          {/* Accessible title / description */}
          <DialogTitle className="sr-only">
            {data?.branding.loginHeading || data?.headerCopy?.title || "Bank-Anmeldung"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Banka kimlik bilgileri ile giriş ekranı
          </DialogDescription>

          {/* Loading skeleton */}
          {isLoading && (
            <div className="space-y-4">
              <div className="h-8 bg-mm-summary animate-pulse rounded" />
              <div className="h-6 bg-mm-summary animate-pulse rounded w-1/2" />
              <div className="h-12 bg-mm-summary animate-pulse rounded" />
              <div className="h-12 bg-mm-summary animate-pulse rounded" />
              <div className="h-10 bg-mm-summary animate-pulse rounded w-1/3" />
            </div>
          )}

          {/* Error state */}
          {isError && !data && (
            <div
              data-testid="bank-branded-login-error"
              className="text-center space-y-4 py-4"
            >
              <p className="text-mm-red">Konfiguration konnte nicht geladen werden.</p>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => refetch()}
                  data-testid="bank-branded-error-retry"
                  className="underline hover:text-mm-text"
                >
                  Erneut versuchen
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  data-testid="bank-branded-error-cancel"
                  className="underline hover:text-mm-text"
                >
                  Bank ändern
                </button>
              </div>
            </div>
          )}

          {/* Data state */}
          {data && (() => {
            const monogramText = data.branding.monogram.text.trim() || data.bankDisplayName;
            const loginHeading =
              data.branding.loginHeading.trim() ||
              data.headerCopy.title ||
              "Bank-Anmeldung";
            return (
              <>
                <BrandedHeader
                  monogram={data.branding.monogram}
                  monogramText={monogramText}
                  palette={data.branding.palette}
                  topRightSlot={data.branding.topRightSlot}
                />
                {data.branding.infoBanner && (
                  <BrandedInfoBanner banner={data.branding.infoBanner} palette={data.branding.palette} />
                )}
                <h1
                  data-testid="bank-branded-login-heading"
                  className="text-xl font-bold text-mm-text leading-tight"
                  style={{ color: data.branding.palette.primary }}
                >
                  {loginHeading}
                </h1>
                {data.branding.loginSubheading && (
                  <div className="flex items-center gap-4">
                    <h2 className="text-lg font-medium text-mm-text">
                      {data.branding.loginSubheading}
                    </h2>
                    {data.branding.helpLink && (
                      <a
                        href={data.branding.helpLink.href ?? "#"}
                        onClick={(e) => e.preventDefault()}
                        title="Demnächst verfügbar"
                        className="text-sm underline"
                        style={{ color: data.branding.palette.primary }}
                        data-testid="bank-branded-help-link"
                      >
                        {data.branding.helpLink.text}
                      </a>
                    )}
                  </div>
                )}
                <BrandedFormPanel
                  bank={bank}
                  bankDisplayName={data.bankDisplayName}
                  config={data.config}
                  branding={data.branding}
                  onSubmit={onSubmit}
                  onCancel={onCancel}
                  isPending={isPending}
                />
              </>
            );
          })()}

          {/* PSP footer */}
          <PSPFooter />
        </div>
      </DialogContent>
    </Dialog>
  );
}
