import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { lecturerTasksApi } from "@/features/lecturer-courses/api/lecturerTasksApi";
import type {
  LecturerCourseTaskDetail,
  LecturerCourseTaskListItem,
} from "@/features/lecturer-courses/types/lecturerTask";
import { formatTaskDueDate } from "@/features/my-courses/types/studentTask";

interface LecturerCourseTasksPageProps {
  courseId: number;
  deliveryId?: number;
  onBackToCourse: () => void;
  onOpenTaskSubmissions: (courseId: number, taskId: number, deliveryId?: number) => void;
}

interface TaskDraft {
  title: string;
  content: string;
  dueDate: string;
  maxPoints: string;
}

function createEmptyDraft(): TaskDraft {
  return { title: "", content: "", dueDate: "", maxPoints: "" };
}

export default function LecturerCourseTasksPage({
  courseId,
  deliveryId,
  onBackToCourse,
  onOpenTaskSubmissions,
}: LecturerCourseTasksPageProps) {
  const [tasks, setTasks] = useState<LecturerCourseTaskListItem[]>([]);
  const [editingTask, setEditingTask] = useState<LecturerCourseTaskDetail | null>(null);
  const [draft, setDraft] = useState<TaskDraft>(createEmptyDraft());
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const resolvedDeliveryId = deliveryId;

  const reloadTasks = async () => {
    if (!resolvedDeliveryId) {
      return;
    }

    const data = await lecturerTasksApi.getTasks(courseId, resolvedDeliveryId);
    setTasks(data);
  };

  useEffect(() => {
    if (!deliveryId) {
      setIsLoading(false);
      setError("Brak formy realizacji. Wróć do kursu i wybierz formę.");
      return;
    }

    const activeDeliveryId = deliveryId;
    let cancelled = false;

    async function loadTasks() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await lecturerTasksApi.getTasks(courseId, activeDeliveryId);
        if (!cancelled) {
          setTasks(data);
        }
      } catch {
        if (!cancelled) {
          setTasks([]);
          setError("Nie udało się pobrać listy zadań.");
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
  }, [courseId, resolvedDeliveryId]);

  useEffect(() => {
    if (!message) {
      return;
    }

    const timeoutId = window.setTimeout(() => setMessage(null), 2200);
    return () => window.clearTimeout(timeoutId);
  }, [message]);

  const resetForm = () => {
    setDraft(createEmptyDraft());
    setEditingTask(null);
    setSelectedFile(null);
    setIsFormOpen(false);
  };

  const handleEdit = async (taskId: number) => {
    try {
      const detail = await lecturerTasksApi.getTaskDetail(courseId, taskId);
      setEditingTask(detail);
      setDraft({
        title: detail.title,
        content: detail.content,
        dueDate: detail.dueDate ? detail.dueDate.slice(0, 10) : "",
        maxPoints: detail.maxPoints != null ? String(detail.maxPoints) : "",
      });
      setSelectedFile(null);
      setIsFormOpen(true);
    } catch {
      setMessage("Nie udało się wczytać zadania do edycji.");
    }
  };

  const handleSave = async () => {
    if (!resolvedDeliveryId || !draft.title.trim()) {
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const dueDate = draft.dueDate ? `${draft.dueDate}T23:59:59` : null;
      const maxPoints = draft.maxPoints.trim() === "" ? null : Number(draft.maxPoints);
      if (maxPoints != null && Number.isNaN(maxPoints)) {
        setMessage("Podaj poprawną liczbę punktów.");
        return;
      }

      let savedTask: LecturerCourseTaskDetail;

      if (editingTask) {
        savedTask = await lecturerTasksApi.updateTask(courseId, editingTask.id, {
          id: editingTask.id,
          title: draft.title.trim(),
          content: draft.content,
          dueDate,
          sortOrder: editingTask.sortOrder,
          maxPoints,
        });
      } else {
        savedTask = await lecturerTasksApi.createTask(courseId, {
          courseDeliveryId: resolvedDeliveryId,
          title: draft.title.trim(),
          content: draft.content,
          dueDate,
          maxPoints,
        });
      }

      if (selectedFile) {
        savedTask = await lecturerTasksApi.uploadTaskAttachment(courseId, savedTask.id, selectedFile);
      }

      await reloadTasks();
      resetForm();
      setMessage(editingTask ? "Zadanie zostało zaktualizowane." : "Zadanie zostało dodane.");
    } catch (saveError) {
      if (isAxiosError(saveError) && typeof saveError.response?.data === "object") {
        const data = saveError.response.data as { message?: string };
        setMessage(data.message ?? "Nie udało się zapisać zadania.");
      } else {
        setMessage("Nie udało się zapisać zadania.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (taskId: number) => {
    if (!window.confirm("Usunąć to zadanie?")) {
      return;
    }

    setIsSaving(true);
    try {
      await lecturerTasksApi.deleteTask(courseId, taskId);
      await reloadTasks();
      if (editingTask?.id === taskId) {
        resetForm();
      }
      setMessage("Zadanie zostało usunięte.");
    } catch {
      setMessage("Nie udało się usunąć zadania.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-layout my-courses-page course-tasks-page">
      {message ? (
        <div className="cart-toast" role="status">
          <i className="bi bi-info-circle-fill" aria-hidden="true" />
          {message}
        </div>
      ) : null}

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Zadania</h1>
          <p className="home-section-subtitle">
            {isLoading ? "Ładowanie..." : `${tasks.length} zadań dla wybranej formy`}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToCourse} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót do kursu
          </button>
          {!isFormOpen ? (
            <button className="btn btn-primary" onClick={() => setIsFormOpen(true)} type="button">
              Dodaj zadanie
            </button>
          ) : null}
        </div>

        {isFormOpen ? (
          <section className="course-task-editor">
            <h2>{editingTask ? "Edytuj zadanie" : "Nowe zadanie"}</h2>
            <label className="course-task-editor-field">
              <span>Tytuł</span>
              <input
                className="attendance-field-input"
                onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                type="text"
                value={draft.title}
              />
            </label>
            <label className="course-task-editor-field">
              <span>Treść</span>
              <textarea
                className="attendance-field-input course-task-editor-textarea"
                onChange={(event) => setDraft((current) => ({ ...current, content: event.target.value }))}
                rows={8}
                value={draft.content}
              />
            </label>
            <label className="course-task-editor-field">
              <span>Termin wykonania</span>
              <input
                className="attendance-field-input"
                onChange={(event) => setDraft((current) => ({ ...current, dueDate: event.target.value }))}
                type="date"
                value={draft.dueDate}
              />
            </label>
            <label className="course-task-editor-field">
              <span>Maks. punktów (opcjonalnie)</span>
              <input
                className="attendance-field-input"
                inputMode="decimal"
                onChange={(event) => setDraft((current) => ({ ...current, maxPoints: event.target.value }))}
                type="text"
                value={draft.maxPoints}
              />
            </label>
            <label className="course-task-editor-field">
              <span>Załącznik</span>
              <input
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.jpg,.jpeg,.png,.webp"
                onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                type="file"
              />
              {editingTask?.attachmentFileName ? (
                <small>Aktualny plik: {editingTask.attachmentFileName}</small>
              ) : null}
            </label>
            <div className="course-task-editor-actions">
              <button
                className="btn btn-primary"
                disabled={isSaving || !draft.title.trim()}
                onClick={() => void handleSave()}
                type="button"
              >
                {isSaving ? "Zapisywanie..." : "Zapisz"}
              </button>
              <button className="btn btn-outline" disabled={isSaving} onClick={resetForm} type="button">
                Anuluj
              </button>
            </div>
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
            <p className="home-section-subtitle">Dodaj pierwsze zadanie dla studentów tej formy.</p>
          </div>
        ) : (
          <div className="course-task-list">
            {tasks.map((task) => (
              <article className="course-task-list-item course-task-list-item-static" key={task.id}>
                <div className="course-task-list-item-icon" aria-hidden="true">
                  <i className="bi bi-journal-text" />
                </div>
                <div className="course-task-list-item-main">
                  <strong className="course-task-list-item-title">{task.title}</strong>
                  <span className="course-task-list-item-meta">
                    Termin: {formatTaskDueDate(task.dueDate)}
                  </span>
                  {task.hasAttachment ? (
                    <span className="course-task-list-item-badge">
                      <i className="bi bi-paperclip" aria-hidden="true" /> Załącznik
                    </span>
                  ) : null}
                  {task.pendingReviewCount > 0 ? (
                    <span className="course-task-list-item-badge">
                      Do oceny: {task.pendingReviewCount}
                    </span>
                  ) : null}
                  {task.submittedCount > 0 ? (
                    <span className="course-task-list-item-meta">
                      Oddanych: {task.submittedCount}
                    </span>
                  ) : null}
                </div>
                <div className="course-task-list-item-actions">
                  <button
                    className="btn btn-primary"
                    disabled={isSaving}
                    onClick={() => onOpenTaskSubmissions(courseId, task.id, resolvedDeliveryId)}
                    type="button"
                  >
                    Zgłoszenia
                  </button>
                  <button
                    className="btn btn-outline"
                    disabled={isSaving}
                    onClick={() => void handleEdit(task.id)}
                    type="button"
                  >
                    Edytuj
                  </button>
                  <button
                    className="btn btn-outline"
                    disabled={isSaving}
                    onClick={() => void handleDelete(task.id)}
                    type="button"
                  >
                    Usuń
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
