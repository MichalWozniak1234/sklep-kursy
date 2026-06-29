export interface MyAcademicSemester {
  id: number;
  name: string;
  type: number;
  academicYearStart: number;
  academicYearEnd: number;
  isCurrent: boolean;
}

export interface MyCoursesFilterState {
  academicSemesterId: number | null;
  studyPlanId: number | null;
}

export const MY_COURSES_FILTERS_STORAGE_KEY = "portal-my-courses-filters";

export function formatAcademicSemesterLabel(semester: MyAcademicSemester): string {
  const trimmedName = semester.name.trim();
  if (trimmedName) {
    return trimmedName;
  }

  const typeLabel = semester.type === 1 ? "letni" : "zimowy";
  return `${typeLabel} ${semester.academicYearStart}/${semester.academicYearEnd}`;
}
