export function formatMoney(amount: number, currency?: string) {
  const normalizedAmount = amount.toFixed(2);
  return currency ? `${normalizedAmount} ${currency}` : normalizedAmount;
}

export function formatDateTime(
  value: string | null | undefined,
  fallback = "-"
) {
  return value ? new Date(value).toLocaleString() : fallback;
}

export function formatDate(value: string | null | undefined, fallback = "-") {
  return value ? new Date(value).toLocaleDateString() : fallback;
}

export function formatPercentage(value: number, fractionDigits = 2) {
  return `${value.toFixed(fractionDigits)}%`;
}
