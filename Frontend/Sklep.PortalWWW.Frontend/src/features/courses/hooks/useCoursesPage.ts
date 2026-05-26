import { useEffect, useMemo, useState } from "react";
import { courseApi } from "../api/courseApi";
import type { CourseListItem } from "../types/course";

export interface CoursesPageState {
  courses: CourseListItem[];
  isLoading: boolean;
  error: string | null;
}

export function useCoursesPage(
  activeCategoryKey: string,
  searchValue: string,
  categoryKeyToId: Record<string, number>
): CoursesPageState {
  const [courses, setCourses] = useState<CourseListItem[]>([]);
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

  return { courses, isLoading, error };
}
