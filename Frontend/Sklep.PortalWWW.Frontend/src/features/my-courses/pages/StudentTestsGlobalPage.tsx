import { useEffect, useState } from "react";
import { studentTestsApi } from "@/features/my-courses/api/studentTestsApi";
import StudentGlobalTestRow from "@/features/my-courses/components/StudentGlobalTestRow";
import type { StudentCourseTestListItem } from "@/features/my-courses/types/studentTest";

export default function StudentTestsGlobalPage() {
  const [tests, setTests] = useState<StudentCourseTestListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const items = await studentTestsApi.getMyTests();
        if (!cancelled) {
          setTests(items);
        }
      } catch {
        if (!cancelled) {
          setError("Nie udało się pobrać testów.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page-layout my-courses-page student-tasks-global-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Testy</span>
      </nav>

      <div className="student-tasks-global-header">
        <h1 className="student-tasks-global-header__title">Testy</h1>
      </div>

      <div className="page-layout-body">
        {isLoading ? (
          <p className="home-section-subtitle">Ładowanie testów...</p>
        ) : error ? (
          <p className="home-section-subtitle">{error}</p>
        ) : tests.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Nie masz jeszcze testów.</p>
            <p className="home-section-subtitle">Gdy wykładowca doda test do kursu, pojawi się tutaj.</p>
          </div>
        ) : (
          <div className="student-global-task-list">
            {tests.map((test) => (
              <StudentGlobalTestRow key={`${test.courseId}-${test.id}`} test={test} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
