import { useEffect, useMemo, useState } from "react";
import { courseApi } from "../api/courseApi";
import { COURSE_LIST_PAGE_SIZE } from "../constants/coursePagination";
import type { CourseListItem } from "../types/course";

export interface CoursesPageState {
  courses: CourseListItem[];
  paginatedCourses: CourseListItem[];
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
  setCurrentPage: (page: number) => void;
  isLoading: boolean;
  error: string | null;
}

export function useCoursesPage(
  activeCategoryKey: string,
  searchValue: string,
  categoryKeyToId: Record<string, number>
): CoursesPageState {
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filters = useMemo(() => {
    const search = searchValue.trim() || undefined;

    if (activeCategoryKey === "promowane") {
      return { promoted: true as const, search };
    }

    if (activeCategoryKey in categoryKeyToId) {
      return { categoryId: categoryKeyToId[activeCategoryKey], search };
    }

    return { search };
  }, [activeCategoryKey, categoryKeyToId, searchValue]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await courseApi.getCourseList({
          ...filters,
          page: currentPage,
          pageSize: COURSE_LIST_PAGE_SIZE,
        });
        if (!cancelled) {
          setCourses(data.items);
          setTotalCount(data.totalCount);
          setTotalPages(Math.max(1, data.totalPages));
        }
      } catch {
        if (!cancelled) {
          setCourses([]);
          setTotalCount(0);
          setTotalPages(1);
          setError("Nie udalo sie pobrac listy kursow.");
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
  }, [currentPage, filters]);

  return {
    courses,
    paginatedCourses: courses,
    currentPage,
    pageSize: COURSE_LIST_PAGE_SIZE,
    totalPages,
    totalCount,
    setCurrentPage,
    isLoading,
    error,
  };
}
