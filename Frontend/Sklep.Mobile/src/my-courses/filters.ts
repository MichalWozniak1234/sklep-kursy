import AsyncStorage from '@react-native-async-storage/async-storage';

import type { MyCoursesContext } from '@/my-courses/types';

export const MY_COURSES_FILTERS_STORAGE_KEY = 'sklep-kursy-mobile:my-courses-filters:v1';

export type MyCoursesFilterState = {
  studyPlanId: number | null;
  programSemesterNumber: number | null;
  shopAcademicSemesterId: number | null;
  academicSemesterId: number | null;
};

export function emptyMyCoursesFilters(): MyCoursesFilterState {
  return {
    studyPlanId: null,
    programSemesterNumber: null,
    shopAcademicSemesterId: null,
    academicSemesterId: null,
  };
}

export function resolveMyCoursesFilters(
  context: MyCoursesContext,
  stored: MyCoursesFilterState | null,
): MyCoursesFilterState {
  const studyPlanId =
    stored?.studyPlanId && context.studyPlans.some((plan) => plan.id === stored.studyPlanId)
      ? stored.studyPlanId
      : context.studyPlans.find((plan) => plan.isPrimary)?.id ?? context.studyPlans[0]?.id ?? null;

  const programSemesterNumber =
    stored?.programSemesterNumber &&
    context.programSemesters.some((semester) => semester.semesterNumber === stored.programSemesterNumber)
      ? stored.programSemesterNumber
      : context.defaultProgramSemesterNumber ?? context.programSemesters[0]?.semesterNumber ?? null;

  const shopAcademicSemesterId =
    stored?.shopAcademicSemesterId &&
    context.shopAcademicSemesters.some((semester) => semester.id === stored.shopAcademicSemesterId)
      ? stored.shopAcademicSemesterId
      : context.defaultShopAcademicSemesterId &&
          context.shopAcademicSemesters.some(
            (semester) => semester.id === context.defaultShopAcademicSemesterId,
          )
        ? context.defaultShopAcademicSemesterId
        : context.shopAcademicSemesters.find((semester) => semester.isCurrent)?.id ??
          context.shopAcademicSemesters[0]?.id ??
          null;

  const academicSemesters = context.academicSemesters ?? [];
  const academicSemesterId =
    stored?.academicSemesterId && academicSemesters.some((semester) => semester.id === stored.academicSemesterId)
      ? stored.academicSemesterId
      : context.defaultAcademicSemesterId &&
          academicSemesters.some((semester) => semester.id === context.defaultAcademicSemesterId)
        ? context.defaultAcademicSemesterId
        : academicSemesters.find((semester) => semester.isCurrent)?.id ?? academicSemesters[0]?.id ?? null;

  return {
    studyPlanId,
    programSemesterNumber,
    shopAcademicSemesterId,
    academicSemesterId,
  };
}

export async function readStoredMyCoursesFilters(): Promise<MyCoursesFilterState | null> {
  try {
    const raw = await AsyncStorage.getItem(MY_COURSES_FILTERS_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<MyCoursesFilterState>;
    return {
      studyPlanId: typeof parsed.studyPlanId === 'number' ? parsed.studyPlanId : null,
      programSemesterNumber:
        typeof parsed.programSemesterNumber === 'number' ? parsed.programSemesterNumber : null,
      shopAcademicSemesterId:
        typeof parsed.shopAcademicSemesterId === 'number' ? parsed.shopAcademicSemesterId : null,
      academicSemesterId: typeof parsed.academicSemesterId === 'number' ? parsed.academicSemesterId : null,
    };
  } catch {
    return null;
  }
}

export async function writeStoredMyCoursesFilters(filters: MyCoursesFilterState) {
  try {
    await AsyncStorage.setItem(MY_COURSES_FILTERS_STORAGE_KEY, JSON.stringify(filters));
  } catch {
    // Ignore storage failures — filters still work for the current session.
  }
}

export function formatCourseCount(count: number) {
  if (count === 1) {
    return '1 kurs';
  }

  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} kursy`;
  }

  return `${count} kursów`;
}

export function parseRouteInt(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}
