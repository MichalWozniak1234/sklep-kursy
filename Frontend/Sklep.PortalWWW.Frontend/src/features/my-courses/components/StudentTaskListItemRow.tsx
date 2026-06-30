import {
  formatTaskDueDate,
  formatTaskDueDateIso,
  getTaskSubmissionStatusClass,
  getTaskSubmissionStatusLabel,
  StudentTaskSubmissionStatus,
  type StudentCourseTaskListItem,
} from "../types/studentTask";

interface StudentTaskListItemRowProps {
  courseId: number;
  deliveryId?: number;
  task: StudentCourseTaskListItem;
  showCourseMeta?: boolean;
  variant?: "default" | "student";
}

function getStatusIconClass(
  status: StudentTaskSubmissionStatus,
  isPassed: boolean | null | undefined,
): string {
  if (status === StudentTaskSubmissionStatus.Graded) {
    return isPassed ? "is-passed" : "is-failed";
  }

  if (status === StudentTaskSubmissionStatus.Submitted) {
    return "is-submitted";
  }

  return "is-pending";
}

function getStatusIconName(
  status: StudentTaskSubmissionStatus,
  isPassed: boolean | null | undefined,
): string {
  if (status === StudentTaskSubmissionStatus.Graded) {
    return isPassed ? "bi-hand-thumbs-up-fill" : "bi-hand-thumbs-down-fill";
  }

  if (status === StudentTaskSubmissionStatus.Submitted) {
    return "bi-hand-thumbs-up-fill";
  }

  return "bi-clipboard2";
}

export default function StudentTaskListItemRow({
  courseId,
  deliveryId,
  task,
  showCourseMeta = false,
  variant = "default",
}: StudentTaskListItemRowProps) {
  const resolvedCourseId = showCourseMeta ? task.courseId : courseId;
  const resolvedDeliveryId = showCourseMeta ? task.courseDeliveryId : deliveryId;
  const deliveryQuery = resolvedDeliveryId ? `?deliveryId=${resolvedDeliveryId}` : "";
  const taskHref = `#my-courses/${resolvedCourseId}/tasks/${task.id}${deliveryQuery}`;
  const isStudentVariant = variant === "student";
  const statusLabel = getTaskSubmissionStatusLabel(task.submissionStatus, task.isPassed);
  const statusClass = getTaskSubmissionStatusClass(task.submissionStatus, task.isPassed);
  const statusIconClass = getStatusIconClass(task.submissionStatus, task.isPassed);
  const statusIconName = getStatusIconName(task.submissionStatus, task.isPassed);

  const navigateToTask = () => {
    window.location.hash = taskHref;
  };

  if (isStudentVariant) {
    return (
      <article
        className="student-task-row"
        role="link"
        tabIndex={0}
        onClick={navigateToTask}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            navigateToTask();
          }
        }}
        aria-label={`Otwórz zadanie: ${task.title}`}
      >
        <div className={`student-task-row__status-icon ${statusIconClass}`} aria-hidden="true">
          <i className={`bi ${statusIconName}`} />
        </div>

        <div className="student-task-row__main">
          <strong className="student-task-row__title">{task.title}</strong>
          {showCourseMeta ? (
            <span className="student-task-row__course-meta">
              {task.courseTitle} · {task.formName}
            </span>
          ) : null}
          {task.maxPoints != null ? (
            <p className="student-task-row__points">
              Punkty:{" "}
              <span
                className={
                  task.earnedPoints != null ? "student-task-row__points-value" : undefined
                }
              >
                {task.earnedPoints != null ? task.earnedPoints : "—"}
              </span>{" "}
              (max: {task.maxPoints})
            </p>
          ) : null}
          <p className="student-task-row__date">
            Data realizacji: {formatTaskDueDateIso(task.dueDate)}
          </p>
          <span className={`student-task-row__badge ${statusClass}`}>{statusLabel}</span>
        </div>

        <button
          className="student-task-row__action"
          onClick={(event) => {
            event.stopPropagation();
            navigateToTask();
          }}
          type="button"
          aria-label={`${statusLabel === "Do oddania" ? "Wyślij" : "Otwórz"} zadanie: ${task.title}`}
        >
          <i className="bi bi-upload" aria-hidden="true" />
        </button>
      </article>
    );
  }

  return (
    <article
      className="course-task-list-item"
      role="link"
      tabIndex={0}
      onClick={navigateToTask}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigateToTask();
        }
      }}
      aria-label={`Otwórz zadanie: ${task.title}`}
    >
      <div className="course-task-list-item-icon" aria-hidden="true">
        <i className="bi bi-clock" />
      </div>

      <div className="course-task-list-item-main">
        <strong className="course-task-list-item-title">{task.title}</strong>
        {showCourseMeta ? (
          <span className="course-task-list-item-meta">
            {task.courseTitle} · {task.formName}
          </span>
        ) : null}
        <span className="course-task-list-item-meta">
          Data realizacji: {formatTaskDueDate(task.dueDate)}
        </span>
        {task.hasAttachment ? (
          <span className="course-task-list-item-badge">
            <i className="bi bi-paperclip" aria-hidden="true" /> Załącznik
          </span>
        ) : null}
        <span className={`course-task-status-badge ${statusClass}`}>{statusLabel}</span>
      </div>

      <button
        className="course-task-list-item-action"
        onClick={(event) => {
          event.stopPropagation();
          navigateToTask();
        }}
        type="button"
        aria-label="Otwórz szczegóły zadania"
      >
        <i className="bi bi-chevron-right" aria-hidden="true" />
      </button>
    </article>
  );
}
