import type { ScheduleGridColumn } from "@/features/schedule/types/schedule";
import { buildWeekDays } from "@/features/schedule/utils/scheduleGridLayout";
import type { TimeGridCalendarColumnDto } from "@/features/time-grids/types/timeGrid";

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function formatDayHeader(date: Date): string {
  const label = date.toLocaleDateString("pl-PL", { weekday: "short" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatDayDate(date: Date): string {
  return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}`;
}

export function parseDateOnlyLocal(iso: string): Date {
  const [y, m, d] = iso.split("T")[0]!.split("-").map(Number);
  return new Date(y!, m! - 1, d!, 0, 0, 0, 0);
}

/**
 * Kolumny klasycznego tygodnia (pon–nie od weekStart).
 */
export function buildWeekGridColumns(weekStart: Date): ScheduleGridColumn[] {
  const days = buildWeekDays(weekStart);
  return days.map((day) => ({
    key: `week-${day.getFullYear()}-${pad2(day.getMonth() + 1)}-${pad2(day.getDate())}`,
    date: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0, 0),
    label: `${formatDayHeader(day)} ${formatDayDate(day)}`,
    rangeName: null,
    dayOfWeek: day.getDay() === 0 ? 7 : day.getDay(),
  }));
}

/** Kolumny dla dowolnego zakresu dat (wlacznie z dniami od i do). */
export function buildDateRangeGridColumns(rangeFrom: Date, rangeTo: Date): ScheduleGridColumn[] {
  const from = new Date(rangeFrom.getFullYear(), rangeFrom.getMonth(), rangeFrom.getDate(), 0, 0, 0, 0);
  const to = new Date(rangeTo.getFullYear(), rangeTo.getMonth(), rangeTo.getDate(), 0, 0, 0, 0);
  if (from.getTime() > to.getTime()) {
    return buildDateRangeGridColumns(to, from);
  }

  const columns: ScheduleGridColumn[] = [];
  const cursor = new Date(from);
  while (cursor.getTime() <= to.getTime()) {
    const day = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate(), 0, 0, 0, 0);
    columns.push({
      key: `range-${day.getFullYear()}-${pad2(day.getMonth() + 1)}-${pad2(day.getDate())}`,
      date: day,
      label: `${formatDayHeader(day)} ${formatDayDate(day)}`,
      rangeName: null,
      dayOfWeek: day.getDay() === 0 ? 7 : day.getDay(),
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return columns;
}

export function mapTimeGridCalendarToGridColumns(
  columns: TimeGridCalendarColumnDto[]
): ScheduleGridColumn[] {
  return columns.map((column) => ({
    key: `tg-${column.date}-${column.rangeId}`,
    date: parseDateOnlyLocal(column.date),
    label: column.label,
    rangeName: column.rangeName?.trim() ? column.rangeName : null,
    dayOfWeek: column.dayOfWeek,
  }));
}
