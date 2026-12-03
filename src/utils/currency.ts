export function formatCurrency(amount: number, currency: string = "USD") {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(amount);
}

export function formatNumber(amount: number) {
  return new Intl.NumberFormat(undefined).format(amount);
}

/** Symbol for a currency code, e.g. "$" for USD. Falls back to the code. */
export function getCurrencySymbol(currency: string = "USD"): string {
  try {
    return (
      new Intl.NumberFormat(undefined, { style: "currency", currency })
        .formatToParts(0)
        .find((part) => part.type === "currency")?.value ?? currency
    );
  } catch {
    return currency;
  }
}
