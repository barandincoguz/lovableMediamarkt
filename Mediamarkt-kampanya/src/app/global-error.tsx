"use client";

import { useEffect } from "react";

import { logError } from "@/lib/log-error";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logError(error, { context: "global-error", digest: error.digest });
  }, [error]);

  return (
    <html lang="de">
      <body>
        <div className="bg-mm-page min-h-screen flex items-center justify-center px-4 py-10">
          <div className="bg-card border border-mm-border rounded-2xl shadow-lg max-w-xl w-full p-8 sm:p-10">
            <span className="block text-xs font-bold uppercase tracking-[0.12em] text-mm-red mb-2">
              Systemfehler
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-mm-text mb-2 leading-tight">
              Die Anwendung konnte nicht korrekt aufgebaut werden.
            </h1>
            <p className="text-sm sm:text-base text-mm-text-muted leading-relaxed mb-6">
              Ein globaler Fehler ist aufgetreten. Bitte laden Sie die Seite neu
              oder versuchen Sie den letzten Schritt erneut.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center justify-center bg-mm-red text-white hover:bg-mm-red-hover rounded-full px-6 h-11 text-sm font-medium transition-colors"
              >
                Neu laden
              </button>
              <a
                href="/"
                className="inline-flex items-center justify-center border border-mm-border text-mm-text hover:bg-mm-summary rounded-full px-6 h-11 text-sm font-medium transition-colors"
              >
                Zur Startseite
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
