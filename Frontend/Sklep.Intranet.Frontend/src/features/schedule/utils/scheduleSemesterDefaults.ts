import type { Semester } from "@/features/semesters/types/semester";

import { getDefaultViewRangeForSemester } from "@/features/schedule/utils/scheduleDateRange";

/** @deprecated Uzyj {@link getDefaultViewRangeForSemester}. */
export function getWeekStartAlignedToSemester(semester: Semester): Date {
  return getDefaultViewRangeForSemester(semester).from;
}

/**
 * Semestr obejmujący dzisiejszą datę (wg startDate/endDate z API).
 * Gdy brak dopasowania — ostatnio rozpoczęty semestr z listy.
 */
export function getDefaultSemesterId(semesters: Semester[]): string {
  if (semesters.length === 0) {
    return "";
  }

  const now = Date.now();
  const current = semesters.find(
    (s) => new Date(s.startDate).getTime() <= now && new Date(s.endDate).getTime() >= now
  );
  if (current) {
    return String(current.id);
  }

  const sorted = [...semesters].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );
  return sorted[0] ? String(sorted[0].id) : "";
}
