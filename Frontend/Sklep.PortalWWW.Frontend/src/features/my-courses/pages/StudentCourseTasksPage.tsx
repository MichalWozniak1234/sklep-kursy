import { useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import StudentTaskListItemRow from "@/features/my-courses/components/StudentTaskListItemRow";
import { studentTasksApi } from "@/features/my-courses/api/studentTasksApi";
import type { StudentCourseTaskListItem } from "@/features/my-courses/types/studentTask";

interface StudentCourseTasksPageProps {
  courseId: number;
  deliveryId?: number;
  onBackToCourse: () => void;
}

function splitCourseCodeTags(courseCode: string): string[] {
  return courseCode
    .split(/[/,|]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export default function StudentCourseTasksPage({
  courseId,
  deliveryId,
  onBackToCourse,
}: StudentCourseTasksPageProps) {
  const [tasks, setTasks] = useState<StudentCourseTaskListItem[]>([]);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [formName, setFormName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!deliveryId) {
      setIsLoading(false);
      setError("Brak formy realizacji. Wróć do kursu i wybierz formę.");
      return;
    }

    const resolvedDeliveryId = deliveryId;
    let cancelled = false;

    async function loadTasks() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await studentTasksApi.getTasks(courseId, resolvedDeliveryId);
        if (!cancelled) {
          setTasks(data);
          setCourseTitle(data[0]?.courseTitle ?? "");
          setCourseCode(data[0]?.courseCode ?? "");
          setFormName(data[0]?.formName ?? "");
        }
      } catch (loadError) {
        if (!cancelled) {
          setTasks([]);
          if (isAxiosError(loadError) && loadError.response?.status === 404) {
            setError("Nie znaleziono kursu lub nie masz do niego dostępu.");
          } else {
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
  }, [courseId, deliveryId]);

  const tagLabels = useMemo(() => {
    const labels = new Set<string>();
    if (formName) {
      labels.add(formName);
    }

    splitCourseCodeTags(courseCode).forEach((part) => labels.add(part));
    return Array.from(labels);
  }, [courseCode, formName]);

  return (
    <div className="page-layout my-courses-page course-tasks-page student-course-tasks-page">
      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToCourse} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót
          </button>
        </div>

        <section className="student-course-tasks-banner">
          <h1 className="student-course-tasks-banner__title">
            {courseTitle ? `${courseTitle} - Zadania` : "Lista zadań"}
          </h1>
          {courseCode ? <span className="student-course-tasks-banner__code">{courseCode}</span> : null}
        </section>

        {tagLabels.length > 0 ? (
          <section className="student-course-tasks-tags">
            <div className="student-course-tasks-tags__list">
              {tagLabels.map((label) => (
                <span className="student-course-tasks-tag" key={label}>
                  {label}
                </span>
              ))}
            </div>
            <button className="student-course-tasks-requirements-btn" disabled type="button">
              Warunki zaliczenia
            </button>
          </section>
        ) : null}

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
              Prowadzący jeszcze nie dodał zadań dla tej formy realizacji.
            </p>
          </div>
        ) : (
          <div className="student-task-list">
            {tasks.map((task) => (
              <StudentTaskListItemRow
                courseId={courseId}
                deliveryId={deliveryId}
                key={task.id}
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
