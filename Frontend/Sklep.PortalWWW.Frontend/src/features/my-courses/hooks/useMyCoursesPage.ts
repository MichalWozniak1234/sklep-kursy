import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { myCoursesApi } from "../api/myCoursesApi";
import type { MyStudyPlanListItem } from "@/features/study-plans/types/studentStudyPlan";
import type { MyCourseListItem } from "../types/myCourse";
import {
  formatProgramSemesterFilterLabel,
  MY_COURSES_FILTERS_STORAGE_KEY,
  type MyAcademicSemester,
  type MyCoursesContext,
  type MyCoursesFilterState,
  type MyProgramSemester,
} from "../types/myCourseFilters";

export interface MyCoursesPageState {
  programCourses: MyCourseListItem[];
  shopCourses: MyCourseListItem[];
  programSemesters: MyProgramSemester[];
  shopAcademicSemesters: MyAcademicSemester[];
  studyPlans: MyStudyPlanListItem[];
  filters: MyCoursesFilterState;
  selectedSemesterFilterLabel: string;
  selectedPlanFieldOfStudy: string;
  selectedPlanSpecializations: string;
  isLoading: boolean;
  isFiltersLoading: boolean;
  isShopLoading: boolean;
  error: string | null;
  setStudyPlanId: (value: number | null) => void;
  setProgramSemesterNumber: (value: number | null) => void;
  setShopAcademicSemesterId: (value: number | null) => void;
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

  const validShopSemesterId =
    context.defaultShopAcademicSemesterId &&
    context.shopAcademicSemesters.some((semester) => semester.id === context.defaultShopAcademicSemesterId)
      ? context.defaultShopAcademicSemesterId
      : context.shopAcademicSemesters.find((semester) => semester.isCurrent)?.id ??
        context.shopAcademicSemesters[0]?.id ??
        null;

  return {
    studyPlanId: validStudyPlanId,
    programSemesterNumber: validProgramSemesterNumber,
    shopAcademicSemesterId: validShopSemesterId,
    academicSemesterId: stored?.academicSemesterId ?? null,
  };
}

export function useMyCoursesPage(): MyCoursesPageState {
  const [programCourses, setProgramCourses] = useState<MyCourseListItem[]>([]);
  const [shopCourses, setShopCourses] = useState<MyCourseListItem[]>([]);
  const [programSemesters, setProgramSemesters] = useState<MyProgramSemester[]>([]);
  const [shopAcademicSemesters, setShopAcademicSemesters] = useState<MyAcademicSemester[]>([]);
  const [studyPlans, setStudyPlans] = useState<MyStudyPlanListItem[]>([]);
  const [selectedPlanFieldOfStudy, setSelectedPlanFieldOfStudy] = useState("");
  const [selectedPlanSpecializations, setSelectedPlanSpecializations] = useState("");
  const [filters, setFilters] = useState<MyCoursesFilterState>({
    studyPlanId: null,
    programSemesterNumber: null,
    shopAcademicSemesterId: null,
    academicSemesterId: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isShopLoading, setIsShopLoading] = useState(true);
  const [isFiltersLoading, setIsFiltersLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersReady, setFiltersReady] = useState(false);
  const initialStudyPlanIdRef = useRef<number | null | undefined>(undefined);

  const applyContext = useCallback((context: MyCoursesContext, stored: MyCoursesFilterState | null) => {
    setStudyPlans(context.studyPlans);
    setProgramSemesters(context.programSemesters);
    setShopAcademicSemesters(context.shopAcademicSemesters);
    setSelectedPlanFieldOfStudy(context.selectedPlanFieldOfStudy ?? "");
    setSelectedPlanSpecializations(context.selectedPlanSpecializations ?? "");
    setFilters(resolveFilters(context, stored));
    setFiltersReady(true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialContext() {
      setIsFiltersLoading(true);
      setError(null);

      try {
        const stored = readStoredFilters();
        const context = await myCoursesApi.getMyCoursesContext(stored?.studyPlanId ?? null);
        if (!cancelled) {
          applyContext(context, stored);
          initialStudyPlanIdRef.current = resolveFilters(context, stored).studyPlanId;
        }
      } catch {
        if (!cancelled) {
          setStudyPlans([]);
          setProgramSemesters([]);
          setShopAcademicSemesters([]);
          setFilters({
            studyPlanId: null,
            programSemesterNumber: null,
            shopAcademicSemesterId: null,
            academicSemesterId: null,
          });
          setFiltersReady(true);
          setError("Nie udało się pobrać filtrów kursów.");
        }
      } finally {
        if (!cancelled) {
          setIsFiltersLoading(false);
        }
      }
    }

    void loadInitialContext();

    return () => {
      cancelled = true;
    };
  }, [applyContext]);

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
        setShopAcademicSemesters(context.shopAcademicSemesters);
        setSelectedPlanFieldOfStudy(context.selectedPlanFieldOfStudy ?? "");
        setSelectedPlanSpecializations(context.selectedPlanSpecializations ?? "");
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
    if (!filtersReady) {
      return;
    }

    let cancelled = false;

    async function loadProgramCourses() {
      if (!filters.studyPlanId || !filters.programSemesterNumber) {
        setProgramCourses([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await myCoursesApi.getProgramCourses({
          studyPlanId: filters.studyPlanId,
          programSemesterNumber: filters.programSemesterNumber,
        });
        if (!cancelled) {
          setProgramCourses(data);
        }
      } catch {
        if (!cancelled) {
          setProgramCourses([]);
          setError("Nie udało się pobrać kursów programu studiów.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadProgramCourses();

    return () => {
      cancelled = true;
    };
  }, [filters.programSemesterNumber, filters.studyPlanId, filtersReady]);

  useEffect(() => {
    if (!filtersReady) {
      return;
    }

    let cancelled = false;

    async function loadShopCourses() {
      if (shopAcademicSemesters.length === 0) {
        setShopCourses([]);
        setIsShopLoading(false);
        return;
      }

      setIsShopLoading(true);

      try {
        const data = await myCoursesApi.getShopCourses(filters.shopAcademicSemesterId);
        if (!cancelled) {
          setShopCourses(data);
        }
      } catch {
        if (!cancelled) {
          setShopCourses([]);
        }
      } finally {
        if (!cancelled) {
          setIsShopLoading(false);
        }
      }
    }

    void loadShopCourses();

    return () => {
      cancelled = true;
    };
  }, [filters.shopAcademicSemesterId, filtersReady, shopAcademicSemesters.length]);

  const setStudyPlanId = useCallback((value: number | null) => {
    setFilters((current) => ({ ...current, studyPlanId: value }));
  }, []);

  const setProgramSemesterNumber = useCallback((value: number | null) => {
    setFilters((current) => ({ ...current, programSemesterNumber: value }));
  }, []);

  const setShopAcademicSemesterId = useCallback((value: number | null) => {
    setFilters((current) => ({ ...current, shopAcademicSemesterId: value }));
  }, []);

  const selectedProgramSemester = useMemo(
    () =>
      programSemesters.find(
        (semester) => semester.semesterNumber === filters.programSemesterNumber,
      ) ?? null,
    [filters.programSemesterNumber, programSemesters],
  );

  return {
    programCourses,
    shopCourses,
    programSemesters,
    shopAcademicSemesters,
    studyPlans,
    filters,
    selectedSemesterFilterLabel: selectedProgramSemester
      ? formatProgramSemesterFilterLabel(selectedProgramSemester)
      : "—",
    selectedPlanFieldOfStudy,
    selectedPlanSpecializations,
    isLoading,
    isFiltersLoading,
    isShopLoading,
    error,
    setStudyPlanId,
    setProgramSemesterNumber,
    setShopAcademicSemesterId,
  };
}
