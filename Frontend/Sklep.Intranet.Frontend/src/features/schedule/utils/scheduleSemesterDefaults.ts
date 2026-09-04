import type { Semester } from "@/features/semesters/types/semester";

import { getDefaultViewRangeForSemester } from "@/features/schedule/utils/scheduleDateRange";

/** @deprecated Uzyj {@link getDefaultViewRangeForSemester}. */
export function getWeekStartAlignedToSemester(semester: Semester): Date {
  return getDefaultViewRangeForSemester(semester).from;
}

/**
 * Semestr obejmujący dziś; w luce między semestrami — ostatnio rozpoczęty (właśnie zakończony).
 * Zgodne z backendowym {@code AcademicSemesterDefaults.ResolveDefaultId}.
 */
export function getDefaultSemesterId(semesters: Semester[]): string {
  if (semesters.length === 0) {
    return "";
  }

  const now = Date.now();
  const started = semesters.filter((s) => new Date(s.startDate).getTime() <= now);

  const current = [...started]
    .filter((s) => new Date(s.endDate).getTime() >= now)
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0];
  if (current) {
    return String(current.id);
  }

  const lastStarted = [...started].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  )[0];
  if (lastStarted) {
    return String(lastStarted.id);
  }

  const earliest = [...semesters].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  )[0];
  return earliest ? String(earliest.id) : "";
}
