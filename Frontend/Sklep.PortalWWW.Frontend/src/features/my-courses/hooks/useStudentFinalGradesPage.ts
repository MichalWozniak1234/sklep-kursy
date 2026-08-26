import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { myCoursesApi } from "../api/myCoursesApi";
import { studentFinalGradesApi } from "../api/studentFinalGradesApi";
import {
  formatProgramSemesterFilterLabel,
  MY_COURSES_FILTERS_STORAGE_KEY,
  type MyCoursesContext,
  type MyCoursesFilterState,
  type MyProgramSemester,
} from "../types/myCourseFilters";
import type { MyStudyPlanListItem } from "@/features/study-plans/types/studentStudyPlan";
import type {
  MyEnrollmentFinalGradeListItem,
  MyEnrollmentFinalGradesPlanSummary,
} from "../types/studentFinalGrade";

export type StudentFinalGradesViewMode = "semester" | "plan";

export interface StudentFinalGradesPageState {
  grades: MyEnrollmentFinalGradeListItem[];
  planSummary: MyEnrollmentFinalGradesPlanSummary | null;
  programSemesters: MyProgramSemester[];
  studyPlans: MyStudyPlanListItem[];
  filters: MyCoursesFilterState;
  selectedSemesterFilterLabel: string;
  isLoading: boolean;
  isPlanLoading: boolean;
  isFiltersLoading: boolean;
  error: string | null;
  setStudyPlanId: (value: number | null) => void;
  setProgramSemesterNumber: (value: number | null) => void;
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
      studyPlanId: typeof parsed.studyPlanId === "number" ? parsed.studyPlanId : null,
      programSemesterNumber:
        typeof parsed.programSemesterNumber === "number" ? parsed.programSemesterNumber : null,
      shopAcademicSemesterId:
        typeof parsed.shopAcademicSemesterId === "number" ? parsed.shopAcademicSemesterId : null,
      academicSemesterId:
        typeof parsed.academicSemesterId === "number" ? parsed.academicSemesterId : null,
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

function resolveFilters(context: MyCoursesContext, stored: MyCoursesFilterState | null): MyCoursesFilterState {
  const validStudyPlanId =
    stored?.studyPlanId && context.studyPlans.some((plan) => plan.id === stored.studyPlanId)
      ? stored.studyPlanId
      : context.studyPlans.find((plan) => plan.isPrimary)?.id ?? context.studyPlans[0]?.id ?? null;

  const validProgramSemesterNumber =
    stored?.programSemesterNumber &&
    context.programSemesters.some(
      (semester) => semester.semesterNumber === stored.programSemesterNumber,
    )
      ? stored.programSemesterNumber
      : context.defaultProgramSemesterNumber ??
        context.programSemesters[0]?.semesterNumber ??
        null;

  return {
    studyPlanId: validStudyPlanId,
    programSemesterNumber: validProgramSemesterNumber,
    shopAcademicSemesterId: stored?.shopAcademicSemesterId ?? null,
    academicSemesterId: stored?.academicSemesterId ?? null,
  };
}

export function useStudentFinalGradesPage(
  viewMode: StudentFinalGradesViewMode,
): StudentFinalGradesPageState {
  const [grades, setGrades] = useState<MyEnrollmentFinalGradeListItem[]>([]);
  const [planSummary, setPlanSummary] = useState<MyEnrollmentFinalGradesPlanSummary | null>(null);
  const [programSemesters, setProgramSemesters] = useState<MyProgramSemester[]>([]);
  const [studyPlans, setStudyPlans] = useState<MyStudyPlanListItem[]>([]);
  const [filters, setFilters] = useState<MyCoursesFilterState>({
    studyPlanId: null,
    programSemesterNumber: null,
    shopAcademicSemesterId: null,
    academicSemesterId: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isPlanLoading, setIsPlanLoading] = useState(false);
  const [isFiltersLoading, setIsFiltersLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersReady, setFiltersReady] = useState(false);
  const initialStudyPlanIdRef = useRef<number | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;

    async function loadContext() {
      setIsFiltersLoading(true);
      setError(null);

      try {
        const stored = readStoredFilters();
        const context = await myCoursesApi.getMyCoursesContext(stored?.studyPlanId ?? null);
        if (!cancelled) {
          setStudyPlans(context.studyPlans);
          setProgramSemesters(context.programSemesters);
          setFilters(resolveFilters(context, stored));
          setFiltersReady(true);
          initialStudyPlanIdRef.current = resolveFilters(context, stored).studyPlanId;
        }
      } catch {
        if (!cancelled) {
          setStudyPlans([]);
          setProgramSemesters([]);
          setFilters({
            studyPlanId: null,
            programSemesterNumber: null,
            shopAcademicSemesterId: null,
            academicSemesterId: null,
          });
          setFiltersReady(true);
          setError("Nie udało się pobrać filtrów planu studiów.");
        }
      } finally {
        if (!cancelled) {
          setIsFiltersLoading(false);
        }
      }
    }

    void loadContext();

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
    if (!filtersReady || !filters.studyPlanId) {
      return;
    }

    if (initialStudyPlanIdRef.current === filters.studyPlanId) {
      initialStudyPlanIdRef.current = null;
      return;
    }

    let cancelled = false;

    async function reloadPlanContext() {
      setIsFiltersLoading(true);
      try {
        const context = await myCoursesApi.getMyCoursesContext(filters.studyPlanId);
        if (cancelled) {
          return;
        }

        setProgramSemesters(context.programSemesters);
        setFilters((current) => {
          const programSemesterNumber =
            current.programSemesterNumber &&
            context.programSemesters.some(
              (semester) => semester.semesterNumber === current.programSemesterNumber,
            )
              ? current.programSemesterNumber
              : context.defaultProgramSemesterNumber ??
                context.programSemesters[0]?.semesterNumber ??
                null;

          return { ...current, programSemesterNumber };
        });
      } catch {
        if (!cancelled) {
          setError("Nie udało się pobrać semestrów planu studiów.");
        }
      } finally {
        if (!cancelled) {
          setIsFiltersLoading(false);
        }
      }
    }

    void reloadPlanContext();

    return () => {
      cancelled = true;
    };
  }, [filters.studyPlanId, filtersReady]);

  useEffect(() => {
    if (!filtersReady || viewMode !== "semester") {
      return;
    }

    let cancelled = false;

    async function loadGrades() {
      if (!filters.studyPlanId || !filters.programSemesterNumber) {
        setGrades([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await studentFinalGradesApi.getFinalGrades({
          studyPlanId: filters.studyPlanId,
          programSemesterNumber: filters.programSemesterNumber,
        });
        if (!cancelled) {
          setGrades(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setGrades([]);
          if (isAxiosError(loadError)) {
            setError("Nie udało się pobrać listy ocen.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadGrades();

    return () => {
      cancelled = true;
    };
  }, [
    filters.programSemesterNumber,
    filters.studyPlanId,
    filtersReady,
    viewMode,
  ]);

  useEffect(() => {
    if (!filtersReady || viewMode !== "plan") {
      return;
    }

    let cancelled = false;

    async function loadPlanSummary() {
      if (!filters.studyPlanId) {
        setPlanSummary(null);
        setIsPlanLoading(false);
        return;
      }

      setIsPlanLoading(true);
      setError(null);

      try {
        const data = await studentFinalGradesApi.getPlanSummary(filters.studyPlanId);
        if (!cancelled) {
          setPlanSummary(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setPlanSummary(null);
          if (isAxiosError(loadError)) {
            setError("Nie udało się pobrać planu ocen.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsPlanLoading(false);
        }
      }
    }

    void loadPlanSummary();

    return () => {
      cancelled = true;
    };
  }, [filters.studyPlanId, filtersReady, viewMode]);

  const setStudyPlanId = useCallback((value: number | null) => {
    setFilters((current) => ({ ...current, studyPlanId: value }));
  }, []);

  const setProgramSemesterNumber = useCallback((value: number | null) => {
    setFilters((current) => ({ ...current, programSemesterNumber: value }));
  }, []);

  const selectedProgramSemester = useMemo(
    () =>
      programSemesters.find(
        (semester) => semester.semesterNumber === filters.programSemesterNumber,
      ) ?? null,
    [filters.programSemesterNumber, programSemesters],
  );

  return {
    grades,
    planSummary,
    programSemesters,
    studyPlans,
    filters,
    selectedSemesterFilterLabel: selectedProgramSemester
      ? formatProgramSemesterFilterLabel(selectedProgramSemester)
      : "—",
    isLoading,
    isPlanLoading,
    isFiltersLoading,
    error,
    setStudyPlanId,
    setProgramSemesterNumber,
  };
}
