export type LogoMonogram = {
  text: string;
  tagline?: string;
};

export type BrandPalette = {
  background: string;
  primary: string;
  ctaBackground: string;
  ctaText?: string;
};

export type InfoBannerPart = { text: string; emphasis?: boolean };

export type InfoBanner = {
  icon?: "info";
  parts: InfoBannerPart[];
};

export type HelpLink = { text: string; href?: string };

export type PromoPanel = { imagePath: string; altText: string };

export type TopRightSlot =
  | { kind: "language-toggle"; lang: string }
  | { kind: "link"; text: string; href?: string }
  | { kind: "none" };

export type BankBranding = {
  monogram: LogoMonogram;
  palette: BrandPalette;
  loginHeading: string;
  loginSubheading?: string;
  ctaLabel: string;
  topRightSlot: TopRightSlot;
  infoBanner?: InfoBanner;
  promoPanel?: PromoPanel;
  helpLink?: HelpLink;
};
