import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import StudentTaskListItemRow from "@/features/my-courses/components/StudentTaskListItemRow";
import { studentTasksApi } from "@/features/my-courses/api/studentTasksApi";
import type { StudentCourseTaskListItem } from "@/features/my-courses/types/studentTask";

export default function StudentTasksGlobalPage() {
  const [tasks, setTasks] = useState<StudentCourseTaskListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadTasks() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await studentTasksApi.getAllTasks();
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
  }, []);

  return (
    <div className="page-layout my-courses-page course-tasks-page">
      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Zadania</h1>
          <p className="home-section-subtitle">
            {isLoading
              ? "Ładowanie zadań..."
              : `${tasks.length} ${tasks.length === 1 ? "zadanie" : "zadań"} ze wszystkich kursów`}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie zadań...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak zadań</p>
            <p className="home-section-subtitle">
              Zadania z Twoich kursów pojawią się tutaj, gdy prowadzący je opublikuje.
            </p>
          </div>
        ) : (
          <div className="student-task-list">
            {tasks.map((task) => (
              <StudentTaskListItemRow
                key={`${task.courseId}-${task.id}`}
                showCourseMeta
                courseId={task.courseId}
                task={task}
                variant="student"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
