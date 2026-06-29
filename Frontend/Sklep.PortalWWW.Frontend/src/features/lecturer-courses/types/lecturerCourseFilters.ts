export const LECTURER_COURSES_FILTERS_STORAGE_KEY = "portal-lecturer-courses-filters";

export interface LecturerCoursesFilterState {
  semesterId: number | null;
}

export interface LecturerAcademicSemester {
  id: number;
  name: string;
  type: number;
  academicYearStart: number;
  academicYearEnd: number;
  isCurrent: boolean;
}

export interface LecturerCoursesContext {
  defaultSemesterId: number | null;
  academicSemesters: LecturerAcademicSemester[];
}

export function formatLecturerAcademicSemesterLabel(semester: LecturerAcademicSemester): string {
  const trimmedName = semester.name.trim();
  if (trimmedName) {
    return trimmedName;
  }

  const typeLabel = semester.type === 1 ? "letni" : "zimowy";
  return `${typeLabel} ${semester.academicYearStart}/${semester.academicYearEnd}`;
}
