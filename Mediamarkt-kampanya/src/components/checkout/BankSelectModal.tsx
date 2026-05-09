"use client";

import { useState, useMemo } from "react";
import { ChevronRight, Search, X } from "lucide-react";

import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { BANKS, type Bank } from "@/core/checkout/banks";
import { BankIcon } from "@/components/checkout/bank-logos";
import { formatCurrencyFromCents } from "@/lib/format";

interface BankSelectModalProps {
  open: boolean;
  totalInCents: number;
  onSelect: (bankSlug: string) => void;
  onCancel: () => void;
  isPending?: boolean;
}

function sortBanks(list: readonly Bank[]): Bank[] {
  // Popular first (in declared order), then alphabetical by name.
  const popular = list.filter((b) => b.popular);
  const rest = [...list].filter((b) => !b.popular).sort((a, b) => a.name.localeCompare(b.name, "de"));
  return [...popular, ...rest];
}

function matchesQuery(bank: Bank, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return bank.name.toLowerCase().includes(q) || bank.slug.toLowerCase().includes(q);
}

export function BankSelectModal({ open, totalInCents, onSelect, onCancel, isPending }: BankSelectModalProps) {
  const [query, setQuery] = useState("");
  const sorted = useMemo(() => sortBanks(BANKS), []);
  const filtered = useMemo(() => sorted.filter((b) => matchesQuery(b, query)), [sorted, query]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <DialogContent
        data-testid="bank-select-modal"
        className="max-w-md w-full p-0 gap-0 [&>button]:hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-3">
          <button
            type="button"
            onClick={onCancel}
            data-testid="bank-select-close"
            aria-label="Schließen"
            className="ml-auto text-mm-text-muted hover:text-mm-text"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* Amount header */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-mm-text-muted">
              Sie zahlen <span className="font-bold text-mm-text">{formatCurrencyFromCents(totalInCents)}</span> an MMS E-Commerce GmbH
            </span>
          </div>

          {/* Heading */}
          <DialogTitle className="text-xl font-bold text-mm-text leading-tight">
            Wählen Sie die Bank für die Zahlung aus
          </DialogTitle>
          <DialogDescription className="sr-only">
            Bank-Auswahl für Direktüberweisung
          </DialogDescription>

          {/* Search + country dropdown placeholder */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-mm-text-muted" />
              <Input
                data-testid="bank-search-input"
                placeholder="Bank oder Filiale suchen"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9 h-10 rounded-sm border-mm-border"
              />
            </div>
            <div
              role="button"
              aria-disabled="true"
              className="h-10 px-3 rounded-sm border border-mm-border flex items-center gap-1 text-sm text-mm-text bg-mm-summary cursor-default"
              title="Demnächst verfügbar"
            >
              🇩🇪 DE
            </div>
          </div>

          {/* IBAN link placeholder */}
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="block text-sm underline text-mm-text-muted hover:text-mm-text"
            title="Demnächst verfügbar"
          >
            Sie möchten Ihre IBAN verwenden?
          </a>

          {/* Bank list */}
          <ul className="max-h-[60vh] overflow-y-auto divide-y divide-mm-border">
            {filtered.length === 0 && (
              <li
                data-testid="bank-search-empty"
                className="py-6 text-center text-sm text-mm-text-muted"
              >
                Keine Bank gefunden für "{query.trim()}".
              </li>
            )}
            {filtered.map((bank) => (
              <li key={bank.slug}>
                <button
                  type="button"
                  data-testid={`bank-row-${bank.slug}`}
                  onClick={() => onSelect(bank.slug)}
                  disabled={isPending}
                  className="w-full flex items-center gap-3 px-2 py-3 hover:bg-mm-summary text-left disabled:opacity-50"
                >
                  <BankIcon icon={bank.icon} />
                  <span className="flex-1 font-medium text-mm-text">{bank.name}</span>
                  <ChevronRight className="h-4 w-4 text-mm-text-muted flex-shrink-0" strokeWidth={1.75} />
                </button>
              </li>
            ))}
          </ul>

          {/* Footer */}
          <div className="border-t pt-3 text-center text-xs text-mm-text-muted">
            secured by <span className="font-bold text-[#0018A8]">Deutsche Bank</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
