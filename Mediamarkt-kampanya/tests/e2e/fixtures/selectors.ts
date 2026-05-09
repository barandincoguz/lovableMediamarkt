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
    processingLoading: "Zahlung wird autorisiert",
    processingWait: "Bitte warten",
    manualReviewMessage: "Wichtige Mitteilung",
    paymentWarning: "Zahlung abgelehnt",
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
  cmd: {
    approve: "Onayla",
    reject: "Red",
    retry: "Tekrar",
    waitDropdownTrigger: "Beklet",
    waitOptionPrimary: "Banka Bekletme 1",
    waitOptionSecondary: "Ek Onay Bekletme",
    waitOptionLoading: "Yükleniyor (Spinner)",
    reset: "Sıfırla",
    operatorMessageToggle: "Operatör Mesajı",
  },
  statusLabels: {
    active:  "Aktif",
    waiting: "Beklemede",
    warning: "Uyarı",
    retry:   "Tekrar",
    success: "Başarılı",
  },
  stepLabels: {
    intro:               "Giriş",
    selectProvider:      "Ödeme Yöntemi",
    checkoutIdentity:    "Sipariş Doğrulama",
    paymentAuth:         "Ödeme Doğrulama",
    processingLoading:   "Yükleniyor",
    processingWait:      "Lütfen Bekleyin",
    processingWait2:     "İkinci Bekleme",
    manualReviewMessage: "Operatör Mesajı",
    paymentWarning:      "Uyarı",
    paymentRetry:        "Yeniden Dene",
    paymentSuccess:      "Başarılı",
  },
  errorBoundary: {
    headline: "Beklenmeyen bir hata oluştu.",
    retryButton: "Tekrar dene",
    reloadButton: "Sayfayı yenile",
  },
} as const;
