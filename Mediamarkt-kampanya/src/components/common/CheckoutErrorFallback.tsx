"use client";

import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { ErrorFallbackProps } from "@/components/common/ErrorBoundary";

export function CheckoutErrorFallback({
  error,
  resetErrorBoundary,
  hasExhaustedRetries,
}: ErrorFallbackProps) {
  const handlePrimary = () => {
    if (hasExhaustedRetries) {
      window.location.reload();
      return;
    }
    resetErrorBoundary();
  };

  return (
    <div className="bg-mm-page min-h-[60vh] flex items-center justify-center px-4 py-10">
      <div className="bg-card border border-mm-border rounded-2xl shadow-lg max-w-xl w-full p-8 sm:p-10">
        <AlertTriangle className="w-10 h-10 text-mm-red mb-4" />
        <span className="block text-xs font-bold uppercase tracking-[0.12em] text-mm-red mb-2">
          MediaMarkt
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-mm-text mb-2 leading-tight">
          Ein unerwarteter Fehler ist aufgetreten.
        </h1>
        <p className="text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6">
          {hasExhaustedRetries
            ? "Bitte laden Sie die Seite neu, um fortzufahren."
            : "Bitte versuchen Sie es erneut. Ihre Bestellung ist sicher und wurde nicht abgeschickt."}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            onClick={handlePrimary}
            className="bg-mm-red text-white hover:bg-mm-red-hover rounded-full px-6 h-11"
          >
            {hasExhaustedRetries ? "Seite neu laden" : "Erneut versuchen"}
          </Button>
          <Button
            asChild
            variant="outline"
            className="border-mm-border text-mm-text rounded-full px-6 h-11"
          >
            <a href="/">Zur Startseite</a>
          </Button>
        </div>
        {process.env.NODE_ENV === "development" && error instanceof Error && error.message && (
          <details className="mt-6 text-xs text-mm-text-muted font-mono">
            <summary className="cursor-pointer">Fehlermeldung (dev)</summary>
            <pre className="mt-2 whitespace-pre-wrap break-words">{error.message}</pre>
          </details>
        )}
      </div>
    </div>
  );
}
