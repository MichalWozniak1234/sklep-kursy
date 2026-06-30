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

  const totalPages = Math.max(1, Math.ceil(courses.length / COURSE_LIST_PAGE_SIZE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedCourses = useMemo(() => {
    const startIndex = (currentPage - 1) * COURSE_LIST_PAGE_SIZE;
    return courses.slice(startIndex, startIndex + COURSE_LIST_PAGE_SIZE);
  }, [courses, currentPage]);

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await courseApi.getCourseList(filters);
        if (!cancelled) {
          setCourses(data);
        }
      } catch {
        if (!cancelled) {
          setCourses([]);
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
  }, [filters]);

  return {
    courses,
    paginatedCourses,
    currentPage,
    pageSize: COURSE_LIST_PAGE_SIZE,
    totalPages,
    setCurrentPage,
    isLoading,
    error,
  };
}
