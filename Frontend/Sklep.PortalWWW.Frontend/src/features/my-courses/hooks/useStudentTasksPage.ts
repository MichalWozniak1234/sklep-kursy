import { useCallback, useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { myCoursesApi } from "../api/myCoursesApi";
import {
  studentTasksApi,
  type StudentGlobalTasksTab,
} from "../api/studentTasksApi";
import {
  formatProgramSemesterFilterLabel,
  MY_COURSES_FILTERS_STORAGE_KEY,
  type MyCoursesContext,
  type MyCoursesFilterState,
  type MyProgramSemester,
} from "../types/myCourseFilters";
import type { MyStudyPlanListItem } from "@/features/study-plans/types/studentStudyPlan";
import type { StudentCourseTaskListItem } from "../types/studentTask";

export interface StudentTasksPageState {
  tasks: StudentCourseTaskListItem[];
  programSemesters: MyProgramSemester[];
  studyPlans: MyStudyPlanListItem[];
  filters: MyCoursesFilterState;
  activeTab: StudentGlobalTasksTab;
  selectedSemesterFilterLabel: string;
  listBarTitle: string;
  isLoading: boolean;
  isFiltersLoading: boolean;
  error: string | null;
  setProgramSemesterNumber: (value: number | null) => void;
  setActiveTab: (tab: StudentGlobalTasksTab) => void;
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
  };
}

function getListBarTitle(tab: StudentGlobalTasksTab, taskCount: number): string {
  if (tab === "recent") {
    return "Ostatnie 10 ocenionych zadań";
  }

  if (tab === "incomplete") {
    return taskCount === 1
      ? "1 niezrealizowane zadanie"
      : `${taskCount} niezrealizowanych zadań`;
  }

  return taskCount === 1
    ? "1 zadanie do zaliczenia lub oceny"
    : `${taskCount} zadań do zaliczenia lub oceny`;
}

export function useStudentTasksPage(): StudentTasksPageState {
  const [tasks, setTasks] = useState<StudentCourseTaskListItem[]>([]);
  const [programSemesters, setProgramSemesters] = useState<MyProgramSemester[]>([]);
  const [studyPlans, setStudyPlans] = useState<MyStudyPlanListItem[]>([]);
  const [filters, setFilters] = useState<MyCoursesFilterState>({
    studyPlanId: null,
    programSemesterNumber: null,
    shopAcademicSemesterId: null,
  });
  const [activeTab, setActiveTab] = useState<StudentGlobalTasksTab>("pending");
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltersLoading, setIsFiltersLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersReady, setFiltersReady] = useState(false);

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
        }
      } catch {
        if (!cancelled) {
          setStudyPlans([]);
          setProgramSemesters([]);
          setFilters({ studyPlanId: null, programSemesterNumber: null, shopAcademicSemesterId: null });
          setFiltersReady(true);
          setError("Nie udało się pobrać filtrów semestru.");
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
    if (!filtersReady) {
      return;
    }

    let cancelled = false;

    async function loadTasks() {
      if (!filters.studyPlanId || !filters.programSemesterNumber) {
        setTasks([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await studentTasksApi.getGlobalTasks({
          studyPlanId: filters.studyPlanId,
          programSemesterNumber: filters.programSemesterNumber,
          tab: activeTab,
        });
        if (!cancelled) {
          setTasks(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setTasks([]);
          if (isAxiosError(loadError)) {
            setError("Nie udało się pobrać listy zadań.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadTasks();

    return () => {
      cancelled = true;
    };
  }, [
    activeTab,
    filters.programSemesterNumber,
    filters.studyPlanId,
    filtersReady,
  ]);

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

  const listBarTitle = useMemo(() => getListBarTitle(activeTab, tasks.length), [activeTab, tasks.length]);

  return {
    tasks,
    programSemesters,
    studyPlans,
    filters,
    activeTab,
    selectedSemesterFilterLabel: selectedProgramSemester
      ? formatProgramSemesterFilterLabel(selectedProgramSemester)
      : "—",
    listBarTitle,
    isLoading,
    isFiltersLoading,
    error,
    setProgramSemesterNumber,
    setActiveTab,
  };
}
