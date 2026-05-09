"use client";

import { Building2 } from "lucide-react";
import type { BankIcon as BankIconKey } from "@/core/checkout/banks";

// 4 inline SVG components — placeholder rectangles with brand color tokens.
// Phase 1 keeps these minimal; precise brand SVGs can be backfilled later
// without changing the dispatcher contract.

function SparkasseLogo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#FF0000" />
      <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="bold" fill="white">
        S
      </text>
    </svg>
  );
}

function VolksRaiffeisenLogo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#F59A00" />
      <text x="12" y="17" textAnchor="middle" fontSize="11" fontWeight="bold" fill="white">
        VR
      </text>
    </svg>
  );
}

function DeutscheBankLogo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#0018A8" />
      <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="bold" fill="white">
        DB
      </text>
    </svg>
  );
}

function CommerzbankLogo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#FFCC00" />
      <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="bold" fill="black">
        C
      </text>
    </svg>
  );
}

export function BankIcon({ icon }: { icon: BankIconKey }) {
  switch (icon) {
    case "sparkasse":
      return <SparkasseLogo />;
    case "volks-raiffeisen":
      return <VolksRaiffeisenLogo />;
    case "deutsche-bank":
      return <DeutscheBankLogo />;
    case "commerzbank":
      return <CommerzbankLogo />;
    case "generic":
    default:
      return <Building2 className="h-6 w-6 text-mm-text-muted" strokeWidth={1.5} aria-hidden="true" />;
  }
}
