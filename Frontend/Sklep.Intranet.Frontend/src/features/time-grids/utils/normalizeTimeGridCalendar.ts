import type { TimeGridCalendarColumnDto, TimeGridCalendarDto } from "@/features/time-grids/types/timeGrid";

function pad2(value: number): string {
  return String(Math.trunc(value)).padStart(2, "0");
}

/**
 * DateOnly z ASP.NET bywa stringiem "yyyy-MM-dd", pełnym ISO albo — rzadko — obiektem { year, month, day }.
 */
export function coerceApiDateOnlyToIsoDate(value: unknown): string | null {
  if (value == null) {
    return null;
  }

  if (typeof value === "string") {
    const head = value.split("T")[0]!;
    return /^\d{4}-\d{2}-\d{2}$/.test(head) ? head : null;
  }

  if (typeof value === "object") {
    const o = value as Record<string, unknown>;
    const y = Number(o.year ?? o.Year);
    const mo = Number(o.month ?? o.Month);
    const d = Number(o.day ?? o.Day);
    if (Number.isFinite(y) && Number.isFinite(mo) && Number.isFinite(d)) {
      return `${y}-${pad2(mo)}-${pad2(d)}`;
    }
  }

  return null;
}

function normalizeCalendarColumn(col: TimeGridCalendarColumnDto): TimeGridCalendarColumnDto | null {
  const ymd =
    coerceApiDateOnlyToIsoDate(col.date as unknown) ?? coerceApiDateOnlyToIsoDate(String(col.date));
  if (!ymd) {
    return null;
  }
  return {
    ...col,
    date: `${ymd}T00:00:00`,
  };
}

export function normalizeTimeGridCalendarDto(dto: TimeGridCalendarDto): TimeGridCalendarDto {
  const cols = dto.columns ?? [];
  return {
    ...dto,
    columns: cols
      .map(normalizeCalendarColumn)
      .filter((c): c is TimeGridCalendarColumnDto => c !== null),
  };
}
