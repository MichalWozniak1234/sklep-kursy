export interface MyAcademicSemester {
  id: number;
  name: string;
  type: number;
  academicYearStart: number;
  academicYearEnd: number;
  isCurrent: boolean;
  startDate?: string;
  endDate?: string;
}

export interface MyProgramSemester {
  semesterNumber: number;
  label: string;
  academicSemesterId: number | null;
  academicSemesterLabel: string | null;
  academicYearStart: number;
  academicYearEnd: number;
  academicSemesterType: number;
}

export interface MyCoursesContext {
  studyPlans: import("@/features/study-plans/types/studentStudyPlan").MyStudyPlanListItem[];
  defaultProgramSemesterNumber: number | null;
  programSemesters: MyProgramSemester[];
  shopAcademicSemesters: MyAcademicSemester[];
  defaultShopAcademicSemesterId: number | null;
  academicSemesters: MyAcademicSemester[];
  defaultAcademicSemesterId: number | null;
  selectedPlanFieldOfStudy: string;
  selectedPlanSpecializations: string;
}

export interface MyCoursesFilterState {
  studyPlanId: number | null;
  programSemesterNumber: number | null;
  shopAcademicSemesterId: number | null;
  academicSemesterId: number | null;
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

export function formatProgramSemesterFilterLabel(semester: MyProgramSemester): string {
  const trimmedName = semester.academicSemesterLabel?.trim();
  if (trimmedName) {
    return trimmedName;
  }

  const typeLabel = semester.academicSemesterType === 1 ? "letni" : "zimowy";
  return `${typeLabel} ${semester.academicYearStart}/${semester.academicYearEnd}`;
}
