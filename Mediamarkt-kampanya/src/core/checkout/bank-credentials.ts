import "server-only";

// ── Schema ────────────────────────────────────────────────────────────────────

export type CredentialFieldKey =
  | "username"
  | "netkey"
  | "customer-number"
  | "id"
  | "pin";

export type HeaderVariant = "anmelden" | "verbinden";

export type FieldConfig = {
  key: CredentialFieldKey;
  label: string;
  type: "text" | "password";
  hint?: string;
};

export type BankCredentialsConfig = {
  headerVariant: HeaderVariant;
  fields: FieldConfig[];
};

// ── Variant-level template constants ──────────────────────────────────────────

export const HEADER_COPY: Record<HeaderVariant, { title: string; subtext: string }> = {
  anmelden: {
    title: "Melden Sie sich bei Ihrer Bank an",
    subtext:
      "Verwenden Sie Ihre Online-Banking-Zugangsdaten, um sich anzumelden. Diese Daten werden nur zur Autorisierung dieser Zahlung verwendet.",
  },
  verbinden: {
    title: "Verbinden Sie sich mit Ihrer Bank",
    subtext:
      "Verwenden Sie dieselben Anmeldedaten und Authentifizierungsmethoden wie bei Ihrer Online-Bank.",
  },
};

export const TRUST_CARD = {
  title: "Gesicherte Bankverbindung",
  body: "Ihre Daten werden verwendet, um Sie sicher mit der Bank zu verbinden.",
};

// ── 9 explicit bank configs (keyed by BANKS.slug) ────────────────────────────

const PIN_HINT = "PIN/Passwort (von 5 bis 20 Zeichen)";

const CREDENTIALS_BY_BANK: Record<string, BankCredentialsConfig> = {
  sparkasse: {
    headerVariant: "anmelden",
    fields: [
      { key: "netkey", label: "Sparkassen-NetKey oder Alias", type: "text" },
      { key: "pin", label: "PIN", type: "password", hint: PIN_HINT },
    ],
  },
  "volks-raiffeisen": {
    headerVariant: "anmelden",
    fields: [
      { key: "netkey", label: "VR-NetKey oder Alias", type: "text" },
      { key: "pin", label: "PIN", type: "password", hint: PIN_HINT },
    ],
  },
  comdirect: {
    headerVariant: "verbinden",
    fields: [
      {
        key: "username",
        label: "Teilnehmernummer / Benutzername (E-Mail)",
        type: "text",
      },
    ],
  },
  "mlp-finanzdienstleistungen": {
    headerVariant: "verbinden",
    fields: [
      { key: "customer-number", label: "Kundennummer oder Alias", type: "text" },
      { key: "pin", label: "PIN/Passwort", type: "password", hint: PIN_HINT },
    ],
  },
  postbank: {
    headerVariant: "verbinden",
    fields: [{ key: "id", label: "Postbank ID", type: "text" }],
  },
  "sparda-bank": {
    headerVariant: "anmelden",
    fields: [
      { key: "netkey", label: "Sparda-NetKey oder Alias", type: "text" },
      { key: "pin", label: "PIN", type: "password", hint: PIN_HINT },
    ],
  },
  sozialbank: {
    headerVariant: "verbinden",
    fields: [
      { key: "netkey", label: "NetKey oder Alias", type: "text" },
      { key: "pin", label: "PIN/Passwort", type: "password", hint: PIN_HINT },
    ],
  },
  "deutsche-1822direkt": {
    headerVariant: "anmelden",
    fields: [
      { key: "username", label: "Online-Kennung", type: "text" },
      { key: "pin", label: "Online-PIN", type: "password" },
    ],
  },
  "ing-diba": {
    headerVariant: "anmelden",
    fields: [
      {
        key: "username",
        label: "Zugangsnummer / Benutzername",
        type: "text",
        hint: "Letzte 10 Stellen Ihrer ING IBAN / Depotnummer oder selbst vergebener Benutzername.",
      },
      {
        key: "pin",
        label: "Internetbanking PIN / Passwort",
        type: "password",
        hint: "5- bis 10-stellige Internetbanking PIN oder Passwort, das Sie selbst vergeben haben.",
      },
    ],
  },
};

// ── Region overrides (empty in v1; exists for future sub-bank exceptions) ────

const CREDENTIALS_BY_REGION: Record<string, BankCredentialsConfig> = {};

// ── Generic fallback ──────────────────────────────────────────────────────────

const GENERIC_FALLBACK: BankCredentialsConfig = {
  headerVariant: "anmelden",
  fields: [
    { key: "username", label: "Anmeldename oder Alias", type: "text" },
    { key: "pin", label: "PIN", type: "password", hint: PIN_HINT },
  ],
};

// ── Lookup (prototype-safe, region-first then bank) ──────────────────────────

export function getCredentialsConfig(
  bankSlug: string,
  regionSlug?: string,
): BankCredentialsConfig {
  if (regionSlug && Object.hasOwn(CREDENTIALS_BY_REGION, regionSlug)) {
    return CREDENTIALS_BY_REGION[regionSlug];
  }
  if (Object.hasOwn(CREDENTIALS_BY_BANK, bankSlug)) {
    return CREDENTIALS_BY_BANK[bankSlug];
  }
  return GENERIC_FALLBACK;
}
