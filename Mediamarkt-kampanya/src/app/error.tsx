"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logError } from "@/lib/log-error";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logError(error, { context: "page-error", digest: error.digest });
  }, [error]);

  return (
    <div className="bg-mm-page min-h-screen flex items-center justify-center px-4 py-10">
      <div className="bg-card border border-mm-border rounded-2xl shadow-lg max-w-xl w-full p-8 sm:p-10">
        <AlertTriangle className="w-10 h-10 text-mm-red mb-4" />
        <span className="block text-xs font-bold uppercase tracking-[0.12em] text-mm-red mb-2">
          MediaMarkt
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-mm-text mb-2 leading-tight">
          Etwas ist schiefgelaufen.
        </h1>
        <p className="text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6">
          Die Seite konnte nicht korrekt geladen werden. Bitte versuchen Sie es
          erneut oder kehren Sie zur Startseite zurück.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            onClick={reset}
            className="bg-mm-red text-white hover:bg-mm-red-hover rounded-full px-6 h-11"
          >
            Erneut versuchen
          </Button>
          <Button
            asChild
            variant="outline"
            className="border-mm-border text-mm-text rounded-full px-6 h-11"
          >
            <a href="/">Zur Startseite</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
