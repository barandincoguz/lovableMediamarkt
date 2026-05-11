"use client";
import { Info } from "lucide-react";
import type { InfoBanner, BrandPalette } from "@/contracts/bank-branding";

export function BrandedInfoBanner({
  banner,
  palette,
}: {
  banner: InfoBanner;
  palette: BrandPalette;
}) {
  return (
    <div
      data-testid="bank-branded-info-banner"
      className="max-w-2xl mx-4 sm:mx-auto mt-4 p-3 border rounded-sm flex items-start gap-2 text-sm"
      style={{ borderColor: palette.primary }}
    >
      {banner.icon === "info" && (
        <Info
          className="h-4 w-4 mt-0.5 flex-shrink-0"
          style={{ color: palette.primary }}
          aria-hidden="true"
        />
      )}
      <span>
        {banner.parts.map((part, i) =>
          part.emphasis ? <strong key={i}>{part.text}</strong> : <span key={i}>{part.text}</span>,
        )}
      </span>
    </div>
  );
}
