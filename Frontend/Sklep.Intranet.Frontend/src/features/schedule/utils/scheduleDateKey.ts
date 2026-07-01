import { coerceApiDateOnlyToIsoDate } from "@/features/time-grids/utils/normalizeTimeGridCalendar";

export function normalizeDateOnlyKey(value: string): string | null {
  return coerceApiDateOnlyToIsoDate(value) ?? coerceApiDateOnlyToIsoDate(String(value));
}

export function normalizeDateOnlyKeys(values: string[]): string[] {
  return values
    .map((value) => normalizeDateOnlyKey(value))
    .filter((value): value is string => value !== null);
}

export function formatScheduleDateLabel(
  value: string,
  fallback = "",
  options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }
): string {
  const key = normalizeDateOnlyKey(value);
  if (!key) {
    return fallback || value;
  }

  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1);
  if (!Number.isFinite(date.getTime())) {
    return fallback || value;
  }

  return date.toLocaleDateString("pl-PL", options);
}

export function columnDateKey(date: string): string {
  return normalizeDateOnlyKey(date) ?? date.split("T")[0] ?? date;
}
