// src/core/checkout/banks.ts
//
// Canonical bank registry. Imported by:
//  - src/components/checkout/BankSelectModal.tsx (UI list + search)
//  - src/components/panel/PanelDashboard.tsx (slug → name resolution for "Banka" chip)
//  - src/app/api/checkout-sessions/[slug]/steps/[stepKey]/submit/route.ts (membership validation)
//
// No JSX, no React imports — pure TS so server routes can import safely.
// Logo dispatch lives in src/components/checkout/bank-logos.tsx (UI-side only).

export type BankIcon =
  | "sparkasse"
  | "volks-raiffeisen"
  | "deutsche-bank"
  | "commerzbank"
  | "generic";

export interface Bank {
  slug: string;          // canonical, snake-case, stored in uiMeta.selectedBank
  name: string;          // display name (German), shown to customer + on panel chip
  icon: BankIcon;        // dispatcher key for bank-logos.tsx
  popular?: boolean;     // true → top of list (Phase 1: top-4 only)
  hasRegions?: boolean;  // Phase 2 hook (Sparkasse, Volks and Raiffeisen)
}

export const BANKS: Bank[] = [
  // Top-5 popular banks (explicit logos, sorted to top of list)
  { slug: "sparkasse",         name: "Sparkasse",          icon: "sparkasse",         popular: true, hasRegions: true },
  { slug: "volks-raiffeisen",  name: "Volks and Raiffeisen", icon: "volks-raiffeisen", popular: true, hasRegions: true },
  { slug: "deutsche-bank",     name: "Deutsche Bank",      icon: "deutsche-bank",     popular: true },
  { slug: "commerzbank",       name: "Commerzbank",        icon: "commerzbank",       popular: true },
  { slug: "ing-diba",          name: "ING-DiBa",           icon: "generic",           popular: true },

  // Remaining 55 banks (alphabetical, generic icon)
  { slug: "airbus-bank-gmbh",                                    name: "Airbus Bank GmbH",                                    icon: "generic" },
  { slug: "aktivbank-ag",                                        name: "Aktivbank AG",                                        icon: "generic" },
  { slug: "bank-1-saar-eg",                                      name: "Bank 1 Saar eG",                                      icon: "generic" },
  { slug: "bank-fuer-kirche-und-diakonie-eg-kd-bank",            name: "Bank für Kirche und Diakonie eG - KD-Bank",           icon: "generic" },
  { slug: "bank-im-bistum-essen-eg",                             name: "Bank im Bistum Essen eG",                             icon: "generic" },
  { slug: "bank11",                                              name: "Bank11",                                              icon: "generic" },
  { slug: "bankhaus-anton-hafner-kg",                            name: "Bankhaus Anton Hafner KG",                            icon: "generic" },
  { slug: "bankhaus-bauer-aktiengesellschaft",                   name: "Bankhaus Bauer Aktiengesellschaft",                   icon: "generic" },
  { slug: "bankhaus-e-mayer-ag",                                 name: "Bankhaus E. Mayer AG",                                icon: "generic" },
  { slug: "bankhaus-ellwanger-geiger-ag",                        name: "Bankhaus Ellwanger & Geiger AG",                      icon: "generic" },
  { slug: "bankhaus-gebr-martin-ag",                             name: "Bankhaus Gebr. Martin AG",                            icon: "generic" },
  { slug: "bankhaus-rautenschlein-ag",                           name: "Bankhaus Rautenschlein AG",                           icon: "generic" },
  { slug: "bankhaus-werhahn-gmbh",                               name: "Bankhaus Werhahn GmbH",                               icon: "generic" },
  { slug: "bbbank-eg",                                           name: "BBBank eG",                                           icon: "generic" },
  { slug: "bensberger-bank-eg",                                  name: "Bensberger Bank eG",                                  icon: "generic" },
  { slug: "bethmann-bank-abn-amro-bank-germany",                 name: "Bethmann Bank (Abn Amro Bank Germany)",               icon: "generic" },
  { slug: "bfw-bank-fuer-wohnungswirtschaft-ag",                 name: "BfW - Bank für Wohnungswirtschaft AG",                icon: "generic" },
  { slug: "btv-bank-fuer-tirol-und-vorarlberg-ag",               name: "BTV Bank für Tirol und Vorarlberg AG Zweigniederlassung Deutschland", icon: "generic" },
  { slug: "c24",                                                 name: "C24",                                                 icon: "generic" },
  { slug: "comdirect",                                           name: "Comdirect",                                           icon: "generic" },
  { slug: "cronbank-ag",                                         name: "Cronbank AG",                                         icon: "generic" },
  { slug: "cvw-privatbank-ag",                                   name: "CVW-Privatbank AG",                                   icon: "generic" },
  { slug: "deutsche-1822direkt",                                 name: "Deutsche 1822Direkt",                                 icon: "generic" },
  { slug: "deutsche-kreditbank-ag-dkb",                          name: "Deutsche Kreditbank AG (DKB)",                        icon: "generic" },
  { slug: "dkm-darlehnskasse-muenster-eg",                       name: "DKM Darlehnskasse Münster eG",                        icon: "generic" },
  { slug: "donner-reuschel-ag",                                  name: "Donner & Reuschel AG",                                icon: "generic" },
  { slug: "edekabank-ag-hamburg",                                name: "EDEKABANK AG Hamburg",                                icon: "generic" },
  { slug: "ethikbank-eg",                                        name: "EthikBank eG",                                        icon: "generic" },
  { slug: "eurocity-bank-ag",                                    name: "Eurocity Bank AG",                                    icon: "generic" },
  { slug: "europaeisch-iranische-handelsbank-ag",                name: "Europäisch-Iranische Handelsbank AG",                 icon: "generic" },
  { slug: "evangelische-bank-eg",                                name: "Evangelische Bank eG",                                icon: "generic" },
  { slug: "evenord-bank-eg-kg",                                  name: "Evenord-Bank eG-KG",                                  icon: "generic" },
  { slug: "flessabank",                                          name: "Flessabank",                                          icon: "generic" },
  { slug: "frankfurter-bankgesellschaft-deutschland-ag",         name: "Frankfurter Bankgesellschaft (Deutschland) AG",       icon: "generic" },
  { slug: "fuerst-fugger-privatbank-aktiengesellschaft",         name: "Fürst Fugger Privatbank Aktiengesellschaft",          icon: "generic" },
  { slug: "fuerstlich-castellsche-bank-credit-casse-ag",         name: "Fürstlich Castell'sche Bank Credit-Casse AG",         icon: "generic" },
  { slug: "gabler-saliter-bankgeschaeft-ag",                     name: "Gabler-Saliter Bankgeschäft AG",                      icon: "generic" },
  { slug: "gls-gemeinschaftsbank-eg",                            name: "GLS Gemeinschaftsbank eG",                            icon: "generic" },
  { slug: "grenke-bank-ag",                                      name: "GRENKE BANK AG",                                      icon: "generic" },
  { slug: "hausbank-muenchen-eg",                                name: "HAUSBANK MÜNCHEN eG Bank für Haus- und Grundbesitz",  icon: "generic" },
  { slug: "hoerner-bank-ag",                                     name: "Hoerner Bank AG",                                     icon: "generic" },
  { slug: "hypovereinsbank",                                     name: "HypoVereinsbank",                                     icon: "generic" },
  { slug: "ikano-bank-ab",                                       name: "Ikano Bank AB (publ) Zweigniederlassung Deutschland", icon: "generic" },
  { slug: "internationales-bankhaus-bodensee-ag",                name: "Internationales Bankhaus Bodensee AG",                icon: "generic" },
  { slug: "isbank-ag-zentrale-frankfurt",                        name: "Isbank AG Zentrale Frankfurt",                        icon: "generic" },
  { slug: "j-t-banka",                                           name: "J&T BANKA",                                           icon: "generic" },
  { slug: "kurhessische-landbank-eg",                            name: "Kurhessische Landbank eG",                            icon: "generic" },
  { slug: "lbbw",                                                name: "LBBW",                                                icon: "generic" },
  { slug: "levobank-eg",                                         name: "levoBank eG",                                         icon: "generic" },
  { slug: "liga-bank-eg",                                        name: "LIGA Bank eG",                                        icon: "generic" },
  { slug: "merck-finck-privatbankiers-ag",                       name: "Merck Finck Privatbankiers AG",                       icon: "generic" },
  { slug: "merkur-privatbank-kgaa",                              name: "MERKUR PRIVATBANK KGaA",                              icon: "generic" },
  { slug: "mkb-mittelstandskreditbank-ag",                       name: "MKB Mittelstandskreditbank AG",                       icon: "generic" },
  { slug: "mlp-finanzdienstleistungen",                          name: "MLP Finanzdienstleistungen",                          icon: "generic" },
  { slug: "n26",                                                 name: "N26",                                                 icon: "generic" },
  { slug: "postbank",                                            name: "Postbank",                                            icon: "generic" },
  { slug: "psd-bank",                                            name: "PSD Bank",                                            icon: "generic" },
  { slug: "sozialbank",                                          name: "SozialBank",                                          icon: "generic" },
  { slug: "sparda-bank",                                         name: "Sparda Bank",                                         icon: "generic" },
];

export function getBankNameBySlug(slug: string | null | undefined): string | undefined {
  if (!slug) return undefined;
  return BANKS.find((b) => b.slug === slug)?.name;
}
