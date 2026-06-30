import type { Semester } from "@/features/semesters/types/semester";

import { addDaysUtc, startOfLocalWeekMonday } from "@/features/schedule/utils/weekStart";

export const SCHEDULE_VIEW_RANGE_MAX_DAYS = 180;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function toDateOnlyKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateOnlyKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year!, month! - 1, day!, 0, 0, 0, 0);
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function normalizeViewRange(from: Date, to: Date): { from: Date; to: Date } {
  const start = startOfLocalDay(from);
  const end = startOfLocalDay(to);
  if (start.getTime() <= end.getTime()) {
    return { from: start, to: end };
  }
  return { from: end, to: start };
}

export function countDaysInclusive(from: Date, to: Date): number {
  const normalized = normalizeViewRange(from, to);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((normalized.to.getTime() - normalized.from.getTime()) / msPerDay) + 1;
}

export function shiftViewRange(from: Date, to: Date, dayDelta: number): { from: Date; to: Date } {
  return normalizeViewRange(addDaysUtc(from, dayDelta), addDaysUtc(to, dayDelta));
}

export function getDefaultViewRangeForSemester(semester: Semester): { from: Date; to: Date } {
  const now = Date.now();
  const rangeStart = new Date(semester.startDate).getTime();
  const rangeEnd = new Date(semester.endDate).getTime();
  const weekStart =
    rangeStart <= now && now <= rangeEnd
      ? startOfLocalWeekMonday(new Date())
      : startOfLocalWeekMonday(new Date(semester.startDate));
  const weekEnd = addDaysUtc(weekStart, 6);
  return normalizeViewRange(weekStart, weekEnd);
}

export function getFullSemesterViewRange(semester: Semester): { from: Date; to: Date } {
  const from = parseDateOnlyKey(semester.startDate.slice(0, 10));
  const to = parseDateOnlyKey(semester.endDate.slice(0, 10));
  return normalizeViewRange(from, to);
}

export function getSemesterDateBounds(semester: Semester | null | undefined): {
  minDate: string;
  maxDate: string;
} | null {
  if (!semester) {
    return null;
  }
  return {
    minDate: semester.startDate.slice(0, 10),
    maxDate: semester.endDate.slice(0, 10),
  };
}

export function clampDateKeyToBounds(
  key: string,
  bounds: { minDate: string; maxDate: string } | null
): string {
  if (!bounds) {
    return key;
  }
  if (key < bounds.minDate) {
    return bounds.minDate;
  }
  if (key > bounds.maxDate) {
    return bounds.maxDate;
  }
  return key;
}

export function formatScheduleDateLabel(date: Date): string {
  return date.toLocaleDateString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatScheduleRangeLabel(from: Date, to: Date): string {
  const normalized = normalizeViewRange(from, to);
  return `${formatScheduleDateLabel(normalized.from)} — ${formatScheduleDateLabel(normalized.to)}`;
}
