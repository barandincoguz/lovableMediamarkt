"use client";
import { useQuery } from "@tanstack/react-query";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { Bank } from "@/core/checkout/banks";
import type { BankBranding } from "@/contracts/bank-branding";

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
  onSubmit: (credentials: Record<string, string>) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function BankBrandedLogin({
  bank,
  regionSlug,
  sessionSlug,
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
    <DialogPrimitive.Root open onOpenChange={(next) => !next && onCancel()}>
      <DialogPrimitive.Portal>
        {/* Plain overlay — no shadcn wrapper so no base animation classes */}
        <DialogPrimitive.Overlay className="fixed inset-0 z-[89] bg-black/80" />
        <DialogPrimitive.Content
          data-testid="bank-branded-login"
          className="fixed inset-0 z-[90] w-screen h-screen overflow-y-auto overflow-x-hidden"
          style={{ background: data?.branding.palette.background ?? "white" }}
        >
        <DialogPrimitive.Title className="sr-only">
          {data?.branding.loginHeading || data?.headerCopy?.title || "Bank-Anmeldung"}
        </DialogPrimitive.Title>
        <DialogPrimitive.Description className="sr-only">
          Banka kimlik bilgileri ile giriş ekranı
        </DialogPrimitive.Description>

        {isLoading && (
          <div className="max-w-2xl mx-auto p-8 space-y-4">
            <div className="h-8 bg-mm-summary animate-pulse rounded" />
            <div className="h-6 bg-mm-summary animate-pulse rounded w-1/2" />
            <div className="h-12 bg-mm-summary animate-pulse rounded" />
            <div className="h-12 bg-mm-summary animate-pulse rounded" />
            <div className="h-10 bg-mm-summary animate-pulse rounded w-1/3" />
          </div>
        )}

        {isError && !data && (
          <div
            data-testid="bank-branded-login-error"
            className="max-w-md mx-auto p-8 text-center space-y-4 mt-20"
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

        {data && (() => {
          const monogramText = data.branding.monogram.text.trim() || data.bankDisplayName;
          const loginHeading = data.branding.loginHeading.trim() || data.headerCopy.title;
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
              <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 min-h-svh">
                <h1
                  data-testid="bank-branded-login-heading"
                  className="text-2xl font-bold mb-2"
                  style={{ color: data.branding.palette.primary }}
                >
                  {loginHeading}
                </h1>
                {data.branding.loginSubheading && (
                  <div className="flex items-center gap-4 mb-6">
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
              </main>
            </>
          );
        })()}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
