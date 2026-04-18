export function formatCurrencyFromCents(
  amountInCents: number,
  currency = "EUR",
  locale = "de-DE"
) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency
  }).format(amountInCents / 100);
}
