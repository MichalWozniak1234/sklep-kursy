import type { Semester } from "@/features/semesters/types/semester";

export interface ProgramSemesterCalendarTarget {
  academicYearStart: number;
  academicYearEnd: number;
  type: number;
}

export function mapProgramSemesterToCalendar(
  studyYearsStart: number,
  programSemesterNumber: number,
  firstSemesterType = 0,
): ProgramSemesterCalendarTarget {
  const index = Math.max(0, programSemesterNumber - 1);
  const type = index % 2 === 0 ? firstSemesterType : firstSemesterType === 0 ? 1 : 0;
  const yearOffset = firstSemesterType === 0 ? 0 : -1;
  const academicYearStart =
    studyYearsStart + yearOffset + Math.floor((index + (firstSemesterType === 1 ? 1 : 0)) / 2);

  return {
    academicYearStart,
    academicYearEnd: academicYearStart + 1,
    type,
  };
}

export function findMatchingSemester(
  semesters: Semester[],
  target: ProgramSemesterCalendarTarget,
): Semester | undefined {
  return semesters.find(
    (semester) =>
      semester.academicYearStart === target.academicYearStart &&
      semester.academicYearEnd === target.academicYearEnd &&
      semester.type === target.type,
  );
}

export function formatSemesterCalendarLabel(
  target: ProgramSemesterCalendarTarget,
  semesters: Semester[],
): string {
  const match = findMatchingSemester(semesters, target);
  if (match?.name.trim()) {
    return match.name.trim();
  }

  const typeLabel = target.type === 1 ? "Lato" : "Zima";
  return `${target.academicYearStart}/${target.academicYearEnd} ${typeLabel}`;
}

export function getExpectedAcademicSemesterId(
  studyYearsStart: number,
  programSemesterNumber: number,
  semesters: Semester[],
  firstSemesterType = 0,
): number | null {
  const target = mapProgramSemesterToCalendar(
    studyYearsStart,
    programSemesterNumber,
    firstSemesterType,
  );
  return findMatchingSemester(semesters, target)?.id ?? null;
}

export function buildCourseSemesterMismatchMessage(
  courseSemesterId: number,
  courseSemesterLabel: string,
  studyYearsStart: number,
  programSemesterNumber: number,
  semesters: Semester[],
  firstSemesterType = 0,
): string | null {
  if (!courseSemesterId || studyYearsStart <= 0) {
    return null;
  }

  const expectedSemesterId = getExpectedAcademicSemesterId(
    studyYearsStart,
    programSemesterNumber,
    semesters,
    firstSemesterType,
  );

  if (expectedSemesterId && courseSemesterId === expectedSemesterId) {
    return null;
  }

  const expectedLabel = formatSemesterCalendarLabel(
    mapProgramSemesterToCalendar(studyYearsStart, programSemesterNumber, firstSemesterType),
    semesters,
  );
  const courseLabel = courseSemesterLabel.trim() || "nieznany semestr";

  return `Kurs jest w ${courseLabel}, a Semestr ${programSemesterNumber} planu to ${expectedLabel}.`;
}
