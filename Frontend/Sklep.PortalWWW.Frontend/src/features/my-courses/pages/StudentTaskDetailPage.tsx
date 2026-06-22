import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { studentTasksApi } from "@/features/my-courses/api/studentTasksApi";
import {
  formatTaskDueDate,
  getTaskSubmissionStatusClass,
  getTaskSubmissionStatusLabel,
  StudentTaskSubmissionStatus,
  type StudentCourseTaskDetail,
} from "@/features/my-courses/types/studentTask";
import { isRichTextEmpty } from "@/utils/richText";
import CourseAttachmentItem from "@/features/course-attachments/components/CourseAttachmentItem";

interface StudentTaskDetailPageProps {
  courseId: number;
  taskId: number;
  deliveryId?: number;
  onBackToTasks: () => void;
}

function getSubmissionStatusText(task: StudentCourseTaskDetail): string {
  if (task.submissionStatus === StudentTaskSubmissionStatus.NotSubmitted) {
    return "Brak odpowiedzi";
  }

  if (task.submissionStatus === StudentTaskSubmissionStatus.Submitted) {
    return task.mySubmission?.isLate ? "Oddane po terminie" : "Oddane — oczekuje na sprawdzenie";
  }

  return getTaskSubmissionStatusLabel(task.submissionStatus, task.mySubmission?.isPassed);
}

export default function StudentTaskDetailPage({
  courseId,
  taskId,
  onBackToTasks,
}: StudentTaskDetailPageProps) {
  const [task, setTask] = useState<StudentCourseTaskDetail | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadTask = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await studentTasksApi.getTaskDetail(courseId, taskId);
      setTask(data);
      setAnswerText(data.mySubmission?.textContent ?? "");
      setPendingFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (loadError) {
      setTask(null);
      if (isAxiosError(loadError) && loadError.response?.status === 404) {
        setError("Nie znaleziono zadania lub nie masz do niego dostępu.");
      } else {
        setError("Nie udało się pobrać szczegółów zadania.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadTask();
  }, [courseId, taskId]);

  useEffect(() => {
    if (!message) {
      return;
    }

    const timeoutId = window.setTimeout(() => setMessage(null), 2500);
    return () => window.clearTimeout(timeoutId);
  }, [message]);

  const handleSubmit = async () => {
    if (!task) {
      return;
    }

    const trimmedAnswer = answerText.trim();
    const sentAttachmentCount = task.mySubmission?.attachments.length ?? 0;
    const hasPendingFiles = pendingFiles.length > 0;
    const hasSentAttachments = sentAttachmentCount > 0;

    if (!trimmedAnswer && !hasPendingFiles && !hasSentAttachments) {
      setMessage("Dodaj treść rozwiązania lub załącznik.");
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      let updatedTask = task;

      if (trimmedAnswer || task.mySubmission) {
        updatedTask = await studentTasksApi.submitTask(courseId, taskId, trimmedAnswer);
      }

      for (const file of pendingFiles) {
        updatedTask = await studentTasksApi.uploadSubmissionAttachment(courseId, taskId, file);
      }

      setTask(updatedTask);
      setAnswerText(updatedTask.mySubmission?.textContent ?? "");
      setPendingFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setMessage("Rozwiązanie zostało wysłane.");
    } catch (submitError) {
      if (isAxiosError(submitError) && typeof submitError.response?.data === "object") {
        const data = submitError.response.data as { message?: string };
        setMessage(data.message ?? "Nie udało się wysłać rozwiązania.");
      } else {
        setMessage("Nie udało się wysłać rozwiązania.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie szczegółów zadania...</p>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error ?? "Nie udało się wczytać zadania."}</p>
        <button className="btn btn-outline" onClick={onBackToTasks} type="button">
          Wróć do listy zadań
        </button>
      </div>
    );
  }

  const hasContent = !isRichTextEmpty(task.content);
  const isGraded = task.submissionStatus === StudentTaskSubmissionStatus.Graded;
  const canSubmit = !isGraded;
  const sentAttachments = task.mySubmission?.attachments ?? [];
  const pendingFileLabel =
    pendingFiles.length > 0
      ? pendingFiles.map((file) => file.name).join(", ")
      : "Nie wybrano plików";

  return (
    <div className="page-layout my-courses-page course-task-detail-page">
      {message ? (
        <div className="cart-toast" role="status">
          <i className="bi bi-info-circle-fill" aria-hidden="true" />
          {message}
        </div>
      ) : null}

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Szczegóły zadania</h1>
          <p className="home-section-subtitle">
            {task.courseTitle} ({task.formName})
          </p>
        </div>
        <span
          className={`course-task-status-badge ${getTaskSubmissionStatusClass(
            task.submissionStatus,
            task.mySubmission?.isPassed,
          )}`}
        >
          {getTaskSubmissionStatusLabel(task.submissionStatus, task.mySubmission?.isPassed)}
        </span>
      </div>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToTasks} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót
          </button>
        </div>

        <section className="course-task-detail-banner">
          {task.courseTitle} ({task.formName.toLowerCase()})
        </section>

        <section className="course-task-detail-heading">
          <i className="bi bi-info-circle-fill" aria-hidden="true" />
          <h2>{task.title}</h2>
        </section>

        {hasContent ? (
          <div
            className="rich-text-preview course-task-detail-content"
            dangerouslySetInnerHTML={{ __html: task.content }}
          />
        ) : (
          <p className="course-task-detail-empty">Brak treści zadania.</p>
        )}

        <section className="course-task-panel-card">
          <header className="course-task-panel-card__header">
            <i className="bi bi-eye-fill" aria-hidden="true" />
            <h3>Lista plików dołączonych do zadania</h3>
          </header>
          <div className="course-task-attachment-section">
            {task.attachmentFileName && task.attachmentUrl ? (
              <CourseAttachmentItem
                attachmentFileName={task.attachmentFileName}
                attachmentPath={task.attachmentUrl}
              />
            ) : (
              <p className="course-task-detail-empty">Brak załączników.</p>
            )}
          </div>
        </section>

        <div className="course-task-submit-columns">
          <section className="course-task-panel-card">
            <header className="course-task-panel-card__header">
              <i className="bi bi-info-circle-fill" aria-hidden="true" />
              <h3>Wysłane rozwiązanie</h3>
            </header>

            <div className="course-task-info-block">
              {task.maxPoints ? (
                <p className="course-task-info-highlight">
                  Punkty (Max. {task.maxPoints})
                </p>
              ) : null}
              <dl className="course-task-info-grid">
                <div>
                  <dt>Termin wykonania</dt>
                  <dd>{formatTaskDueDate(task.dueDate)}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{getSubmissionStatusText(task)}</dd>
                </div>
              </dl>
            </div>

            {isGraded ? (
              <dl className="course-task-info-grid course-task-grade-summary">
                {task.mySubmission?.earnedPoints != null && task.maxPoints ? (
                  <div>
                    <dt>Otrzymane punkty</dt>
                    <dd>
                      {task.mySubmission.earnedPoints} / {task.maxPoints}
                    </dd>
                  </div>
                ) : null}
                {task.mySubmission?.feedback ? (
                  <div className="course-task-feedback-block">
                    <dt>Komentarz prowadzącego</dt>
                    <dd>{task.mySubmission.feedback}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}

            {task.mySubmission?.textContent ? (
              <div className="course-task-submission-preview">
                <h4>Przesłana treść</h4>
                <p>{task.mySubmission.textContent}</p>
              </div>
            ) : null}

            {sentAttachments.length > 0 ? (
              <div className="course-task-attachment-section">
                <h4>Przesłane pliki</h4>
                {sentAttachments.map((attachment) => (
                  <CourseAttachmentItem
                    attachmentFileName={attachment.attachmentFileName}
                    attachmentPath={attachment.attachmentUrl}
                    key={attachment.id}
                  />
                ))}
              </div>
            ) : null}
          </section>

          <section className="course-task-panel-card">
            <header className="course-task-panel-card__header">
              <i className="bi bi-cursor-fill" aria-hidden="true" />
              <h3>Wyślij rozwiązanie zadania</h3>
            </header>

            {canSubmit ? (
              <div className="course-task-submit-form">
                <label className="course-task-editor-field">
                  <span>Treść odpowiedzi</span>
                  <textarea
                    className="course-task-field-input course-task-editor-textarea"
                    onChange={(event) => setAnswerText(event.target.value)}
                    placeholder="Wpisz treść rozwiązania..."
                    rows={8}
                    value={answerText}
                  />
                </label>

                <div className="course-task-file-picker">
                  <p className="course-task-file-picker-hint">
                    Możesz dodać kolejne pliki. Wysłanych plików nie można cofnąć ani zamienić.
                    Dozwolone formaty: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, ZIP, TXT, JPG, PNG, WEBP.
                  </p>
                  <div className="course-task-file-picker-row">
                    <input
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.jpg,.jpeg,.png,.webp"
                      className="course-task-file-picker-input"
                      id="task-submission-file"
                      multiple
                      onChange={(event) =>
                        setPendingFiles(
                          event.target.files ? Array.from(event.target.files) : [],
                        )
                      }
                      ref={fileInputRef}
                      type="file"
                    />
                    <label className="course-task-file-picker-label" htmlFor="task-submission-file">
                      <i className="bi bi-paperclip" aria-hidden="true" />
                      Dodaj pliki
                    </label>
                    <span className="course-task-file-picker-name">{pendingFileLabel}</span>
                  </div>
                </div>

                <div className="course-task-editor-actions">
                  <button
                    className="course-task-submit-btn"
                    disabled={isSubmitting}
                    onClick={() => void handleSubmit()}
                    type="button"
                  >
                    <i className="bi bi-save-fill" aria-hidden="true" />
                    {isSubmitting ? "Wysyłanie..." : "Wyślij"}
                  </button>
                </div>
              </div>
            ) : (
              <p className="course-task-detail-empty">
                Zadanie zostało ocenione — nie można już edytować rozwiązania.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
