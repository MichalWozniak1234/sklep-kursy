import { useEffect, useState } from "react";
import { myCoursesApi } from "../api/myCoursesApi";
import type { MyCourseListItem } from "../types/myCourse";

export interface MyCoursesPageState {
  courses: MyCourseListItem[];
  isLoading: boolean;
  error: string | null;
}

export function useMyCoursesPage(): MyCoursesPageState {
  const [courses, setCourses] = useState<MyCourseListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await myCoursesApi.getMyCourses();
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
  }, []);

  return { courses, isLoading, error };
}
