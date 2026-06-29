import { useCallback, useEffect, useMemo, useState } from "react";
import { myCoursesApi } from "../api/myCoursesApi";
import { studentStudyPlanApi } from "@/features/study-plans/api/studentStudyPlanApi";
import type { MyStudyPlanListItem } from "@/features/study-plans/types/studentStudyPlan";
import type { MyCourseListItem } from "../types/myCourse";
import {
  formatAcademicSemesterLabel,
  MY_COURSES_FILTERS_STORAGE_KEY,
  type MyAcademicSemester,
  type MyCoursesFilterState,
} from "../types/myCourseFilters";

export interface MyCoursesPageState {
  courses: MyCourseListItem[];
  academicSemesters: MyAcademicSemester[];
  studyPlans: MyStudyPlanListItem[];
  filters: MyCoursesFilterState;
  selectedSemesterLabel: string;
  selectedStudyPlanLabel: string;
  isLoading: boolean;
  isFiltersLoading: boolean;
  error: string | null;
  setAcademicSemesterId: (value: number | null) => void;
  setStudyPlanId: (value: number | null) => void;
}

function readStoredFilters(): MyCoursesFilterState | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(MY_COURSES_FILTERS_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<MyCoursesFilterState>;
    return {
      academicSemesterId:
        typeof parsed.academicSemesterId === "number" ? parsed.academicSemesterId : null,
      studyPlanId: typeof parsed.studyPlanId === "number" ? parsed.studyPlanId : null,
    };
  } catch {
    return null;
  }
}

function writeStoredFilters(filters: MyCoursesFilterState) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(MY_COURSES_FILTERS_STORAGE_KEY, JSON.stringify(filters));
}

function resolveDefaultFilters(
  academicSemesters: MyAcademicSemester[],
  studyPlans: MyStudyPlanListItem[],
  stored: MyCoursesFilterState | null,
): MyCoursesFilterState {
  const validSemesterId =
    stored?.academicSemesterId &&
    academicSemesters.some((semester) => semester.id === stored.academicSemesterId)
      ? stored.academicSemesterId
      : academicSemesters.find((semester) => semester.isCurrent)?.id ??
        academicSemesters[0]?.id ??
        null;

  const validStudyPlanId =
    stored?.studyPlanId && studyPlans.some((plan) => plan.id === stored.studyPlanId)
      ? stored.studyPlanId
      : studyPlans.find((plan) => plan.isPrimary)?.id ?? studyPlans[0]?.id ?? null;

  return {
    academicSemesterId: validSemesterId,
    studyPlanId: validStudyPlanId,
  };
}

export function useMyCoursesPage(): MyCoursesPageState {
  const [courses, setCourses] = useState<MyCourseListItem[]>([]);
  const [academicSemesters, setAcademicSemesters] = useState<MyAcademicSemester[]>([]);
  const [studyPlans, setStudyPlans] = useState<MyStudyPlanListItem[]>([]);
  const [filters, setFilters] = useState<MyCoursesFilterState>({
    academicSemesterId: null,
    studyPlanId: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltersLoading, setIsFiltersLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersReady, setFiltersReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadFilters() {
      setIsFiltersLoading(true);
      setError(null);

      try {
        const [semestersData, plansData] = await Promise.all([
          myCoursesApi.getMyAcademicSemesters(),
          studentStudyPlanApi.getMyStudyPlans(),
        ]);

        if (cancelled) {
          return;
        }

        setAcademicSemesters(semestersData);
        setStudyPlans(plansData);
        setFilters(resolveDefaultFilters(semestersData, plansData, readStoredFilters()));
        setFiltersReady(true);
      } catch {
        if (!cancelled) {
          setAcademicSemesters([]);
          setStudyPlans([]);
          setFilters({ academicSemesterId: null, studyPlanId: null });
          setFiltersReady(true);
          setError("Nie udało się pobrać filtrów kursów.");
        }
      } finally {
        if (!cancelled) {
          setIsFiltersLoading(false);
        }
      }
    }

    void loadFilters();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!filtersReady) {
      return;
    }

    writeStoredFilters(filters);
  }, [filters, filtersReady]);

  useEffect(() => {
    if (!filtersReady) {
      return;
    }

    let cancelled = false;

    async function loadCourses() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await myCoursesApi.getMyCourses({
          academicSemesterId: filters.academicSemesterId,
          studyPlanId: filters.studyPlanId,
        });

        if (!cancelled) {
          setCourses(data);
        }
      } catch {
        if (!cancelled) {
          setCourses([]);
          setError("Nie udało się pobrać listy Twoich kursów.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadCourses();

    return () => {
      cancelled = true;
    };
  }, [filters.academicSemesterId, filters.studyPlanId, filtersReady]);

  const setAcademicSemesterId = useCallback((value: number | null) => {
    setFilters((current) => ({ ...current, academicSemesterId: value }));
  }, []);

  const setStudyPlanId = useCallback((value: number | null) => {
    setFilters((current) => ({ ...current, studyPlanId: value }));
  }, []);

  const selectedSemesterLabel = useMemo(() => {
    const selected = academicSemesters.find((semester) => semester.id === filters.academicSemesterId);
    return selected ? formatAcademicSemesterLabel(selected) : "—";
  }, [academicSemesters, filters.academicSemesterId]);

  const selectedStudyPlanLabel = useMemo(() => {
    const selected = studyPlans.find((plan) => plan.id === filters.studyPlanId);
    if (!selected) {
      return "—";
    }

    return selected.displayLabel?.trim() || selected.name;
  }, [filters.studyPlanId, studyPlans]);

  return {
    courses,
    academicSemesters,
    studyPlans,
    filters,
    selectedSemesterLabel,
    selectedStudyPlanLabel,
    isLoading,
    isFiltersLoading,
    error,
    setAcademicSemesterId,
    setStudyPlanId,
  };
}
