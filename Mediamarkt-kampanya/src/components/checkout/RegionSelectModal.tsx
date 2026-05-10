"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Search, X, ArrowLeft } from "lucide-react";

import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { type Bank } from "@/core/checkout/banks";
import { BankIcon } from "@/components/checkout/bank-logos";
import { formatCurrencyFromCents } from "@/lib/format";

interface Region {
  slug: string;
  name: string;
}

interface RegionSelectModalProps {
  open: boolean;
  parentBank: Bank;
  sessionSlug: string;
  totalInCents: number;
  onSelect: (regionSlug: string) => void;
  onBack: () => void;
  onCancel: () => void;
  isPending?: boolean;
}

function matchesQuery(region: Region, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return region.name.toLowerCase().includes(q) || region.slug.toLowerCase().includes(q);
}

export function RegionSelectModal({
  open,
  parentBank,
  sessionSlug,
  totalInCents,
  onSelect,
  onBack,
  onCancel,
  isPending,
}: RegionSelectModalProps) {
  const [query, setQuery] = useState("");

  const { data, isLoading } = useQuery<{ regions: Region[] }>({
    queryKey: ["bank-regions", sessionSlug, parentBank.slug],
    queryFn: async () => {
      const res = await fetch(
        `/api/checkout-sessions/${sessionSlug}/bank-regions/${parentBank.slug}`,
      );
      if (!res.ok) throw new Error("Failed to load regions");
      return res.json();
    },
    staleTime: Infinity, // region list is static per parent
  });

  const regions = data?.regions ?? [];
  const filtered = useMemo(
    () => regions.filter((r) => matchesQuery(r, query)),
    [regions, query],
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <DialogContent
        data-testid="region-select-modal"
        className="max-w-md w-full p-0 gap-0 [&>button]:hidden"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between border-b px-5 py-3">
          <button
            type="button"
            onClick={onCancel}
            data-testid="region-select-close"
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
              Sie zahlen{" "}
              <span className="font-bold text-mm-text">
                {formatCurrencyFromCents(totalInCents)}
              </span>{" "}
              an MMS E-Commerce GmbH
            </span>
          </div>

          {/* Parent bank name */}
          <DialogTitle className="text-xl font-bold text-mm-text leading-tight">
            {parentBank.name}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Filiale-Auswahl für {parentBank.name}
          </DialogDescription>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-mm-text-muted" />
            <Input
              data-testid="region-search-input"
              placeholder="Bank oder Filiale suchen"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 h-10 rounded-sm border-mm-border"
            />
          </div>

          {/* Region list */}
          <ul className="max-h-[55vh] overflow-y-auto divide-y divide-mm-border">
            {isLoading && (
              <>
                {[0, 1, 2, 3, 4].map((i) => (
                  <li
                    key={`skeleton-${i}`}
                    data-testid="region-row-skeleton"
                    className="flex items-center gap-3 px-2 py-3"
                  >
                    <div className="w-6 h-6 rounded bg-mm-summary animate-pulse" />
                    <div className="h-4 flex-1 rounded bg-mm-summary animate-pulse" />
                  </li>
                ))}
              </>
            )}
            {!isLoading && filtered.length === 0 && (
              <li
                data-testid="region-search-empty"
                className="py-6 text-center text-sm text-mm-text-muted"
              >
                Keine Bank gefunden für "{query.trim()}".
              </li>
            )}
            {!isLoading &&
              filtered.map((region) => (
                <li key={region.slug}>
                  <button
                    type="button"
                    data-testid={`region-row-${region.slug}`}
                    onClick={() => onSelect(region.slug)}
                    disabled={isPending}
                    className="w-full flex items-center gap-3 px-2 py-3 hover:bg-mm-summary text-left disabled:opacity-50"
                  >
                    <BankIcon icon="generic" />
                    <span className="flex-1 font-medium text-mm-text">{region.name}</span>
                    <ChevronRight
                      className="h-4 w-4 text-mm-text-muted flex-shrink-0"
                      strokeWidth={1.75}
                    />
                  </button>
                </li>
              ))}
          </ul>

          {/* Back button */}
          <button
            type="button"
            data-testid="region-back"
            onClick={onBack}
            disabled={isPending}
            className="w-full h-11 rounded-full bg-mm-summary hover:bg-mm-border text-mm-text font-medium flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            Zürück zu allen Banken
          </button>

          {/* Footer */}
          <div className="border-t pt-3 text-center text-xs text-mm-text-muted">
            secured by <span className="font-bold text-[#0018A8]">Deutsche Bank</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
