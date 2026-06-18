import { useEffect, useState } from "react";
import { lecturerCoursesApi } from "../api/lecturerCoursesApi";
import type { LecturerCourseListItem } from "../types/lecturerCourse";

export interface LecturerCoursesPageState {
  courses: LecturerCourseListItem[];
  isLoading: boolean;
  error: string | null;
}

export function useLecturerCoursesPage(): LecturerCoursesPageState {
  const [courses, setCourses] = useState<LecturerCourseListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await lecturerCoursesApi.getMyCourses();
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
