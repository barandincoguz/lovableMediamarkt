// Centralized expected strings. When German/Turkish copy churns in the UI,
// update them once here instead of grepping through specs.

export const STOREFRONT_DE = {
  emptyCartHeading: "Dein Warenkorb ist leer",
  cartHeading: "Warenkorb",
  proceedToCheckoutButton: /Zur Kasse/i,
  steps: {
    intro: "Persönliche Daten",
    selectProvider: "Zahlungsart wählen",
    paymentAuth: "Sicherheitsüberprüfung (3D Secure)",
    paymentSuccess: "Vielen Dank für deinen Einkauf!",
  },
  errorBoundary: {
    headline: "Ein unerwarteter Fehler ist aufgetreten.",
    retryButton: "Erneut versuchen",
    reloadButton: "Seite neu laden",
  },
} as const;

export const PANEL_TR = {
  loginHeading: "Panel girişi",
  loginPasswordLabel: "Panel şifresi",
  loginSubmitButton: "Giriş yap",
  loginInvalidPasswordError: "Geçersiz şifre",
  dashboardBrand: "MM Kontrol",
  errorBoundary: {
    headline: "Beklenmeyen bir hata oluştu.",
    retryButton: "Tekrar dene",
    reloadButton: "Sayfayı yenile",
  },
} as const;
