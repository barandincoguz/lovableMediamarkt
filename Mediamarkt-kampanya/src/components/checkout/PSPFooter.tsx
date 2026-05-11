"use client";

import { useId, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const COLLAPSED_OPENING = `Indem ich eine Bank (ein Konto) auswähle, ernenne ich die Deutsche Bank AG (DB) als Zahlungsauslösedienstleister und akzeptiere die Nutzungsbedingungen.`;

function DisclaimerDisclosure() {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        data-testid="psp-disclaimer-toggle"
        className="w-full flex items-start gap-2 text-left text-xs text-mm-text-muted hover:text-mm-text"
      >
        {!open && (
          <span className="flex-1 line-clamp-2">{COLLAPSED_OPENING}</span>
        )}
        {open && (
          <span className="flex-1 sr-only">Rechtliche Hinweise einklappen</span>
        )}
        {open ? (
          <ChevronUp
            className="h-4 w-4 flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />
        ) : (
          <ChevronDown
            className="h-4 w-4 flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />
        )}
      </button>
      <div
        id={panelId}
        hidden={!open}
        data-testid="psp-disclaimer-panel"
        className="text-xs text-mm-text-muted mt-2"
      >
        Indem ich eine Bank (ein Konto) auswähle, ernenne ich die Deutsche Bank AG
        (DB) als Zahlungsauslösedienstleister und akzeptiere die{" "}
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          title="Demnächst verfügbar"
          className="underline hover:text-mm-text"
        >
          Nutzungsbedingungen
        </a>
        . Ich stimme zu, dass die in den folgenden Bildschirmen angegebenen
        personenbezogenen Daten von DB zum Zweck der Erbringung dieser Dienste
        gespeichert werden. Weitere Informationen zur Verarbeitung
        personenbezogener Daten finden Sie in der{" "}
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          title="Demnächst verfügbar"
          className="underline hover:text-mm-text"
        >
          Datenschutzrichtlinie
        </a>{" "}
        der DB.
      </div>
    </div>
  );
}

function SecuredByDB() {
  return (
    <div className="text-center text-xs text-mm-text-muted">
      secured by{" "}
      <span className="font-bold text-[#0018A8]">Deutsche Bank</span>
    </div>
  );
}

export function PSPFooter() {
  return (
    <div className="border-t pt-3 space-y-3">
      <DisclaimerDisclosure />
      <SecuredByDB />
    </div>
  );
}
