import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { lecturerTasksApi } from "@/features/lecturer-courses/api/lecturerTasksApi";
import TaskPassStatusControl from "@/features/lecturer-courses/components/TaskPassStatusControl";
import type {
  LecturerCourseTaskDetail,
  LecturerCourseTaskSubmissionDetail,
  LecturerCourseTaskSubmissionListItem,
  LecturerCourseTaskSubmissionsSummary,
} from "@/features/lecturer-courses/types/lecturerTask";
import { formatTaskDueDate } from "@/features/my-courses/types/studentTask";
import CourseAttachmentItem from "@/features/course-attachments/components/CourseAttachmentItem";

interface LecturerCourseTaskSubmissionsPageProps {
  courseId: number;
  taskId: number;
  deliveryId?: number;
  onBackToTasks: () => void;
}

function formatSubmittedAt(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function LecturerCourseTaskSubmissionsPage({
  courseId,
  taskId,
  onBackToTasks,
}: LecturerCourseTaskSubmissionsPageProps) {
  const [summary, setSummary] = useState<LecturerCourseTaskSubmissionsSummary | null>(null);
  const [task, setTask] = useState<LecturerCourseTaskDetail | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<number | null>(null);
  const [detail, setDetail] = useState<LecturerCourseTaskSubmissionDetail | null>(null);
  const [earnedPoints, setEarnedPoints] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isPassed, setIsPassed] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingSubmissionId, setLoadingSubmissionId] = useState<number | null>(null);
  const [isSavingGrade, setIsSavingGrade] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const loadSequenceRef = useRef(0);

  const reloadSummary = async () => {
    const data = await lecturerTasksApi.getTaskSubmissions(courseId, taskId);
    setSummary(data);
    return data;
  };

  useEffect(() => {
    let cancelled = false;

    async function loadSummary() {
      setIsLoading(true);
      setError(null);

      try {
        const [submissionsData, taskData] = await Promise.all([
          lecturerTasksApi.getTaskSubmissions(courseId, taskId),
          lecturerTasksApi.getTaskDetail(courseId, taskId),
        ]);
        if (!cancelled) {
          setSummary(submissionsData);
          setTask(taskData);
        }
      } catch {
        if (!cancelled) {
          setSummary(null);
          setTask(null);
          setError("Nie udało się pobrać zgłoszeń.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadSummary();

    return () => {
      cancelled = true;
    };
  }, [courseId, taskId]);

  useEffect(() => {
    if (!message) {
      return;
    }

    const timeoutId = window.setTimeout(() => setMessage(null), 2500);
    return () => window.clearTimeout(timeoutId);
  }, [message]);

  const openSubmission = async (row: LecturerCourseTaskSubmissionListItem) => {
    setSelectedMemberId(row.courseGroupMemberId);

    if (!row.hasSubmitted || row.id <= 0) {
      setSelectedSubmissionId(null);
      setDetail(null);
      setEarnedPoints("");
      setFeedback("");
      setIsPassed(null);
      return;
    }

    if (row.id === selectedSubmissionId && detail) {
      return;
    }

    const loadSequence = ++loadSequenceRef.current;
    setSelectedSubmissionId(row.id);
    setLoadingSubmissionId(row.id);
    setDetail(null);

    try {
      const submissionDetail = await lecturerTasksApi.getTaskSubmissionDetail(
        courseId,
        taskId,
        row.id,
      );

      if (loadSequence !== loadSequenceRef.current) {
        return;
      }

      setDetail(submissionDetail);
      setEarnedPoints(
        submissionDetail.earnedPoints != null ? String(submissionDetail.earnedPoints) : "",
      );
      setFeedback(submissionDetail.feedback ?? "");
      setIsPassed(submissionDetail.isPassed);
    } catch {
      if (loadSequence !== loadSequenceRef.current) {
        return;
      }

      setDetail(null);
      setMessage("Nie udało się wczytać zgłoszenia.");
    } finally {
      if (loadSequence === loadSequenceRef.current) {
        setLoadingSubmissionId(null);
      }
    }
  };

  const handleGrade = async () => {
    if (!selectedSubmissionId || !detail || isPassed === null) {
      setMessage("Wybierz zaliczenie (kciuk w górę lub w dół).");
      return;
    }

    setIsSavingGrade(true);
    setMessage(null);

    try {
      const parsedPoints = earnedPoints.trim() === "" ? null : Number(earnedPoints);
      if (parsedPoints != null && Number.isNaN(parsedPoints)) {
        setMessage("Podaj poprawną liczbę punktów.");
        return;
      }

      const updated = await lecturerTasksApi.gradeTaskSubmission(
        courseId,
        taskId,
        selectedSubmissionId,
        {
          earnedPoints: parsedPoints,
          isPassed,
          feedback: feedback.trim(),
        },
      );

      setDetail(updated);
      setIsPassed(updated.isPassed);
      await reloadSummary();
      setMessage("Ocena została zapisana.");
    } catch (gradeError) {
      if (isAxiosError(gradeError) && typeof gradeError.response?.data === "object") {
        const data = gradeError.response.data as { message?: string };
        setMessage(data.message ?? "Nie udało się zapisać oceny.");
      } else {
        setMessage("Nie udało się zapisać oceny.");
      }
    } finally {
      setIsSavingGrade(false);
    }
  };

  const isDetailLoading = loadingSubmissionId != null;
  const hasTaskContent = Boolean(task?.content.trim());

  return (
    <div className="page-layout my-courses-page course-tasks-page course-task-submissions-page">
      {message ? (
        <div className="cart-toast" role="status">
          <i className="bi bi-info-circle-fill" aria-hidden="true" />
          {message}
        </div>
      ) : null}

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Ocena zgłoszeń</h1>
          <p className="home-section-subtitle">
            {task?.courseTitle ?? summary?.taskTitle ?? (isLoading ? "Ładowanie..." : "Brak danych")}
            {task?.formName ? ` · ${task.formName}` : ""}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToTasks} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót do zadań
          </button>
        </div>

        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie zgłoszeń...</p>
          </div>
        ) : summary ? (
          <>
            {task ? (
              <section className="course-task-task-preview">
                <section className="course-task-detail-banner">
                  {task.courseTitle} ({task.formName.toLowerCase()})
                </section>

                <section className="course-task-detail-heading">
                  <i className="bi bi-info-circle-fill" aria-hidden="true" />
                  <h2>{task.title}</h2>
                </section>

                {hasTaskContent ? (
                  <div className="course-task-preview-content">{task.content}</div>
                ) : (
                  <p className="course-task-detail-empty">Brak treści zadania.</p>
                )}

                <section className="course-task-panel-card">
                  <header className="course-task-panel-card__header">
                    <i className="bi bi-eye-fill" aria-hidden="true" />
                    <h3>Materiały zadania</h3>
                  </header>

                  <dl className="course-task-info-grid course-task-preview-meta">
                    <div>
                      <dt>Termin wykonania</dt>
                      <dd>{formatTaskDueDate(task.dueDate)}</dd>
                    </div>
                    <div>
                      <dt>Kod kursu</dt>
                      <dd>{task.courseCode || "—"}</dd>
                    </div>
                    {task.maxPoints ? (
                      <div>
                        <dt>Maks. punktów</dt>
                        <dd>{task.maxPoints}</dd>
                      </div>
                    ) : null}
                  </dl>

                  <div className="course-task-attachment-section">
                    {task?.attachmentFileName && task.attachmentUrl ? (
                      <CourseAttachmentItem
                        attachmentFileName={task.attachmentFileName}
                        attachmentPath={task.attachmentUrl}
                      />
                    ) : (
                      <p className="course-task-detail-empty">Brak załączników.</p>
                    )}
                  </div>
                </section>
              </section>
            ) : null}

            <section className="course-task-submissions-summary">
              <div>
                <strong>{summary.submittedCount}</strong>
                <span>oddanych</span>
              </div>
              <div>
                <strong>{summary.pendingReviewCount}</strong>
                <span>do sprawdzenia</span>
              </div>
              <div>
                <strong>{summary.gradedCount}</strong>
                <span>ocenionych</span>
              </div>
              {summary.maxPoints ? (
                <div>
                  <strong>{summary.maxPoints}</strong>
                  <span>max pkt</span>
                </div>
              ) : null}
            </section>

            <div className="course-task-submissions-layout">
              <section className="course-task-panel-card course-task-students-panel">
                <header className="course-task-panel-card__header">
                  <i className="bi bi-people-fill" aria-hidden="true" />
                  <h3>Lista studentów</h3>
                </header>
                <div className="course-task-students-list">
                  {summary.submissions.map((row) => {
                    const isSelected = selectedMemberId === row.courseGroupMemberId;
                    const isRowLoading = loadingSubmissionId === row.id;

                    return (
                      <button
                        className={`course-task-student-row${isSelected ? " is-selected" : ""}${
                          !row.hasSubmitted ? " is-empty" : ""
                        }`}
                        key={row.courseGroupMemberId}
                        onClick={() => void openSubmission(row)}
                        type="button"
                      >
                        <span className="course-task-student-row__avatar" aria-hidden="true">
                          <i className="bi bi-person-fill" />
                        </span>
                        <span className="course-task-student-row__main">
                          <strong>{row.studentFullName || "Student"}</strong>
                          <span>{row.courseGroupName}</span>
                          <span>
                            {row.hasSubmitted
                              ? `Oddano: ${formatSubmittedAt(row.submittedAt)}`
                              : "Brak zgłoszenia"}
                          </span>
                        </span>
                        <span className="course-task-student-row__status">
                          {isRowLoading ? (
                            <i className="bi bi-arrow-repeat" aria-hidden="true" />
                          ) : row.gradedAt ? (
                            row.isPassed ? (
                              <i className="bi bi-hand-thumbs-up-fill is-passed" aria-hidden="true" />
                            ) : (
                              <i className="bi bi-hand-thumbs-down-fill is-failed" aria-hidden="true" />
                            )
                          ) : row.hasSubmitted ? (
                            <span className="course-task-list-item-badge">Do oceny</span>
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="course-task-panel-card course-task-submission-review">
                <header className="course-task-panel-card__header">
                  <i className="bi bi-journal-check" aria-hidden="true" />
                  <h3>{detail?.studentFullName ?? "Wybierz studenta"}</h3>
                </header>

                {!detail && !isDetailLoading ? (
                  <p className="course-task-detail-empty">
                    Kliknij studenta z listy po lewej, aby zobaczyć zgłoszenie i wystawić ocenę.
                  </p>
                ) : isDetailLoading ? (
                  <p className="course-task-detail-empty">Wczytywanie zgłoszenia...</p>
                ) : detail ? (
                  <div className="course-task-review-body">
                    <dl className="course-task-info-grid">
                      <div>
                        <dt>Email</dt>
                        <dd>{detail.institutionalEmail || "—"}</dd>
                      </div>
                      <div>
                        <dt>Oddano</dt>
                        <dd>{formatSubmittedAt(detail.submittedAt)}</dd>
                      </div>
                      <div>
                        <dt>Grupa</dt>
                        <dd>{detail.courseGroupName || "—"}</dd>
                      </div>
                      {detail.isLate ? (
                        <div>
                          <dt>Termin</dt>
                          <dd className="course-task-submission-late">Po terminie</dd>
                        </div>
                      ) : null}
                    </dl>

                    <div className="course-task-submission-preview">
                      <h4>Treść odpowiedzi</h4>
                      {detail.textContent ? (
                        <p>{detail.textContent}</p>
                      ) : (
                        <p className="course-task-detail-empty">Brak treści tekstowej.</p>
                      )}
                    </div>

                    {detail.attachments.length > 0 ? (
                      <div className="course-task-attachment-section">
                        <h4>Pliki studenta</h4>
                        {detail.attachments.map((attachment) => (
                          <CourseAttachmentItem
                            attachmentFileName={attachment.attachmentFileName}
                            attachmentPath={attachment.attachmentUrl}
                            key={attachment.id}
                          />
                        ))}
                      </div>
                    ) : null}

                    <div className="course-task-grade-form">
                      {detail.taskMaxPoints ? (
                        <label className="course-task-editor-field">
                          <span>Punkty (max {detail.taskMaxPoints})</span>
                          <input
                            className="course-task-field-input"
                            inputMode="decimal"
                            onChange={(event) => setEarnedPoints(event.target.value)}
                            type="text"
                            value={earnedPoints}
                          />
                        </label>
                      ) : null}

                      <TaskPassStatusControl
                        disabled={isSavingGrade}
                        onChange={setIsPassed}
                        value={isPassed}
                      />

                      <label className="course-task-editor-field">
                        <span>Komentarz / uwagi</span>
                        <textarea
                          className="course-task-field-input course-task-editor-textarea"
                          onChange={(event) => setFeedback(event.target.value)}
                          rows={4}
                          value={feedback}
                        />
                      </label>

                      <div className="course-task-editor-actions">
                        <button
                          className="course-task-submit-btn"
                          disabled={isSavingGrade}
                          onClick={() => void handleGrade()}
                          type="button"
                        >
                          <i className="bi bi-save-fill" aria-hidden="true" />
                          {isSavingGrade ? "Zapisywanie..." : "Zapisz ocenę"}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </section>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
