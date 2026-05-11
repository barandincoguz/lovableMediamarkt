"use client";
import type { LogoMonogram, BrandPalette, TopRightSlot } from "@/contracts/bank-branding";

interface Props {
  monogram: LogoMonogram;
  monogramText: string;
  palette: BrandPalette;
  topRightSlot: TopRightSlot;
}

export function BrandedHeader({ monogram, monogramText, palette, topRightSlot }: Props) {
  return (
    <header className="border-b border-mm-border bg-white px-6 py-4 flex items-center justify-between">
      <div data-testid="bank-branded-monogram" className="flex flex-col">
        <span className="text-xl font-bold tracking-tight" style={{ color: palette.primary }}>
          {monogramText}
        </span>
        {monogram.tagline && (
          <span className="text-xs italic text-mm-text-muted">{monogram.tagline}</span>
        )}
      </div>
      {topRightSlot.kind === "language-toggle" && (
        <button
          type="button"
          data-testid="bank-branded-language-toggle"
          aria-label="Sprache wechseln"
          className="text-sm font-medium hover:underline"
          style={{ color: palette.primary }}
        >
          🌐 {topRightSlot.lang}
        </button>
      )}
      {topRightSlot.kind === "link" && (
        <a
          href={topRightSlot.href ?? "#"}
          onClick={(e) => e.preventDefault()}
          title="Demnächst verfügbar"
          data-testid="bank-branded-top-right-link"
          className="text-sm hover:underline"
          style={{ color: palette.primary }}
        >
          {topRightSlot.text}
        </a>
      )}
      {topRightSlot.kind === "none" && null}
    </header>
  );
}
