import "server-only";
import type { BankBranding } from "@/contracts/bank-branding";

const BRANDINGS: Record<string, BankBranding> = {
  "deutsche-1822direkt": {
    monogram: {
      text: "1822direkt",
      tagline: "Mein Leben. Mein Banking.",
    },
    palette: {
      background: "#f4f4f4",
      primary: "#0066b3",
      ctaBackground: "#6c6c6c",
      ctaText: "#ffffff",
    },
    loginHeading: "Online-Banking.",
    loginSubheading: "Anmeldung",
    ctaLabel: "Anmelden",
    topRightSlot: { kind: "link", text: "Zur Startseite" },
    helpLink: { text: "Benötigen Sie Hilfe?" },
  },
  "ing-diba": {
    monogram: { text: "ING" },
    palette: {
      background: "#ffffff",
      primary: "#ff6200",
      ctaBackground: "#ff6200",
      ctaText: "#ffffff",
    },
    loginHeading: "Anmelden mit Zugangsdaten",
    ctaLabel: "Anmelden",
    topRightSlot: { kind: "language-toggle", lang: "DEU|de" },
    infoBanner: {
      icon: "info",
      parts: [
        { text: "Achten Sie darauf, dass die Adresse im Webbrowser mit " },
        { text: "https://myaccount.ing.com", emphasis: true },
        { text: " beginnt." },
      ],
    },
  },
};

const DEFAULT_LOGIN: BankBranding = {
  monogram: { text: "" },
  palette: {
    background: "hsl(var(--mm-page-bg))",
    primary: "hsl(var(--mm-red))",
    ctaBackground: "hsl(var(--mm-red))",
    ctaText: "#ffffff",
  },
  loginHeading: "",
  ctaLabel: "Weiter",
  topRightSlot: { kind: "none" },
};

export function getBankBranding(bankSlug: string): BankBranding {
  if (Object.hasOwn(BRANDINGS, bankSlug)) {
    return BRANDINGS[bankSlug];
  }
  return DEFAULT_LOGIN;
}
