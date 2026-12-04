import { useCallback, useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { myCoursesApi } from "../api/myCoursesApi";
import {
  studentTasksApi,
  STUDENT_TASKS_PAGE_SIZE,
  type StudentGlobalTasksTab,
} from "../api/studentTasksApi";
import {
  formatAcademicSemesterLabel,
  MY_COURSES_FILTERS_STORAGE_KEY,
  type MyAcademicSemester,
  type MyCoursesContext,
  type MyCoursesFilterState,
} from "../types/myCourseFilters";
import type { StudentCourseTaskListItem } from "../types/studentTask";

export interface StudentTasksPageState {
  tasks: StudentCourseTaskListItem[];
  academicSemesters: MyAcademicSemester[];
  filters: MyCoursesFilterState;
  activeTab: StudentGlobalTasksTab;
  selectedSemesterFilterLabel: string;
  listBarTitle: string;
  isLoading: boolean;
  isFiltersLoading: boolean;
  error: string | null;
  page: number;
  totalCount: number;
  totalPages: number;
  pageSize: number;
  setAcademicSemesterId: (value: number | null) => void;
  setActiveTab: (tab: StudentGlobalTasksTab) => void;
  setPage: (page: number) => void;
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

function resolveAcademicSemesterId(
  academicSemesters: MyAcademicSemester[],
  defaultAcademicSemesterId: number | null | undefined,
  storedId: number | null | undefined,
): number | null {
  if (storedId && academicSemesters.some((semester) => semester.id === storedId)) {
    return storedId;
  }

  if (
    defaultAcademicSemesterId &&
    academicSemesters.some((semester) => semester.id === defaultAcademicSemesterId)
  ) {
    return defaultAcademicSemesterId;
  }

  return academicSemesters.find((semester) => semester.isCurrent)?.id ?? academicSemesters[0]?.id ?? null;
}

function resolveFilters(context: MyCoursesContext, stored: MyCoursesFilterState | null): MyCoursesFilterState {
  const academicSemesters = context.academicSemesters ?? [];

  return {
    studyPlanId: stored?.studyPlanId ?? null,
    programSemesterNumber: stored?.programSemesterNumber ?? null,
    shopAcademicSemesterId: stored?.shopAcademicSemesterId ?? null,
    academicSemesterId: resolveAcademicSemesterId(
      academicSemesters,
      context.defaultAcademicSemesterId,
      stored?.academicSemesterId,
    ),
  };
}

function getListBarTitle(tab: StudentGlobalTasksTab, totalCount: number): string {
  if (tab === "recent") {
    return "Ostatnie 10 ocenionych zadań";
  }

  if (tab === "incomplete") {
    return totalCount === 1
      ? "1 niezrealizowane zadanie"
      : `${totalCount} niezrealizowanych zadań`;
  }

  return totalCount === 1
    ? "1 zadanie do zaliczenia lub oceny"
    : `${totalCount} zadań do zaliczenia lub oceny`;
}

export function useStudentTasksPage(): StudentTasksPageState {
  const [tasks, setTasks] = useState<StudentCourseTaskListItem[]>([]);
  const [academicSemesters, setAcademicSemesters] = useState<MyAcademicSemester[]>([]);
  const [filters, setFilters] = useState<MyCoursesFilterState>({
    studyPlanId: null,
    programSemesterNumber: null,
    shopAcademicSemesterId: null,
    academicSemesterId: null,
  });
  const [activeTab, setActiveTabState] = useState<StudentGlobalTasksTab>("pending");
  const [page, setPageState] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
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
          setAcademicSemesters(context.academicSemesters ?? []);
          setFilters(resolveFilters(context, stored));
          setFiltersReady(true);
        }
      } catch {
        if (!cancelled) {
          setAcademicSemesters([]);
          setFilters({
            studyPlanId: null,
            programSemesterNumber: null,
            shopAcademicSemesterId: null,
            academicSemesterId: null,
          });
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
      if (!filters.academicSemesterId) {
        setTasks([]);
        setTotalCount(0);
        setTotalPages(0);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await studentTasksApi.getGlobalTasks({
          academicSemesterId: filters.academicSemesterId,
          tab: activeTab,
          page: activeTab === "recent" ? 1 : page,
          pageSize: STUDENT_TASKS_PAGE_SIZE,
          limit: activeTab === "recent" ? 10 : undefined,
        });
        if (!cancelled) {
          setTasks(data.items);
          setTotalCount(data.totalCount);
          setTotalPages(data.totalPages);
        }
      } catch (loadError) {
        if (!cancelled) {
          setTasks([]);
          setTotalCount(0);
          setTotalPages(0);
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
  }, [activeTab, filters.academicSemesterId, filtersReady, page]);

  const setAcademicSemesterId = useCallback((value: number | null) => {
    setPageState(1);
    setFilters((current) => ({ ...current, academicSemesterId: value }));
  }, []);

  const setActiveTab = useCallback((tab: StudentGlobalTasksTab) => {
    setPageState(1);
    setActiveTabState(tab);
  }, []);

  const setPage = useCallback((nextPage: number) => {
    setPageState(nextPage);
  }, []);

  const selectedAcademicSemester = useMemo(
    () => academicSemesters.find((semester) => semester.id === filters.academicSemesterId) ?? null,
    [academicSemesters, filters.academicSemesterId],
  );

  const listBarTitle = useMemo(() => getListBarTitle(activeTab, totalCount), [activeTab, totalCount]);

  return {
    tasks,
    academicSemesters,
    filters,
    activeTab,
    selectedSemesterFilterLabel: selectedAcademicSemester
      ? formatAcademicSemesterLabel(selectedAcademicSemester)
      : "Wybierz semestr",
    listBarTitle,
    isLoading,
    isFiltersLoading,
    error,
    page,
    totalCount,
    totalPages,
    pageSize: STUDENT_TASKS_PAGE_SIZE,
    setAcademicSemesterId,
    setActiveTab,
    setPage,
  };
}
