import { useCallback, useEffect, useMemo, useState } from "react";
import { lecturerCoursesApi } from "../api/lecturerCoursesApi";
import type { LecturerCourseListItem } from "../types/lecturerCourse";
import {
  formatLecturerAcademicSemesterLabel,
  LECTURER_COURSES_FILTERS_STORAGE_KEY,
  type LecturerAcademicSemester,
  type LecturerCoursesContext,
  type LecturerCoursesFilterState,
} from "../types/lecturerCourseFilters";

export interface LecturerCoursesPageState {
  courses: LecturerCourseListItem[];
  academicSemesters: LecturerAcademicSemester[];
  filters: LecturerCoursesFilterState;
  selectedSemesterLabel: string;
  isLoading: boolean;
  isFiltersLoading: boolean;
  error: string | null;
  setSemesterId: (value: number | null) => void;
}

function readStoredFilters(): LecturerCoursesFilterState | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(LECTURER_COURSES_FILTERS_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<LecturerCoursesFilterState>;
    return {
      semesterId: typeof parsed.semesterId === "number" ? parsed.semesterId : null,
    };
  } catch {
    return null;
  }
}

function writeStoredFilters(filters: LecturerCoursesFilterState) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(LECTURER_COURSES_FILTERS_STORAGE_KEY, JSON.stringify(filters));
}

function resolveFilters(
  context: LecturerCoursesContext,
  stored: LecturerCoursesFilterState | null,
): LecturerCoursesFilterState {
  const validSemesterId =
    stored?.semesterId &&
    context.academicSemesters.some((semester) => semester.id === stored.semesterId)
      ? stored.semesterId
      : context.defaultSemesterId ?? context.academicSemesters[0]?.id ?? null;

  return { semesterId: validSemesterId };
}

export function useLecturerCoursesPage(): LecturerCoursesPageState {
  const [courses, setCourses] = useState<LecturerCourseListItem[]>([]);
  const [academicSemesters, setAcademicSemesters] = useState<LecturerAcademicSemester[]>([]);
  const [filters, setFilters] = useState<LecturerCoursesFilterState>({ semesterId: null });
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
        const context = await lecturerCoursesApi.getCoursesContext();
        if (!cancelled) {
          setAcademicSemesters(context.academicSemesters);
          setFilters(resolveFilters(context, stored));
          setFiltersReady(true);
        }
      } catch {
        if (!cancelled) {
          setAcademicSemesters([]);
          setFilters({ semesterId: null });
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

    async function loadCourses() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await lecturerCoursesApi.getMyCourses(
          academicSemesters.length > 0 ? filters.semesterId : null,
        );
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
  }, [academicSemesters.length, filters.semesterId, filtersReady]);

  const setSemesterId = useCallback((value: number | null) => {
    setFilters({ semesterId: value });
  }, []);

  const selectedSemester = useMemo(
    () => academicSemesters.find((semester) => semester.id === filters.semesterId) ?? null,
    [academicSemesters, filters.semesterId],
  );

  return {
    courses,
    academicSemesters,
    filters,
    selectedSemesterLabel: selectedSemester
      ? formatLecturerAcademicSemesterLabel(selectedSemester)
      : "—",
    isLoading,
    isFiltersLoading,
    error,
    setSemesterId,
  };
}
