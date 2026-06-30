import type { StudentGlobalTasksTab } from "../api/studentTasksApi";
import {
  formatTaskDateShort,
  formatTaskDueDate,
  StudentTaskSubmissionStatus,
  type StudentCourseTaskListItem,
} from "../types/studentTask";

interface StudentGlobalTaskRowProps {
  task: StudentCourseTaskListItem;
  tab: StudentGlobalTasksTab;
}

function getStatusIconClass(task: StudentCourseTaskListItem): string {
  if (task.submissionStatus === StudentTaskSubmissionStatus.Graded) {
    return task.isPassed ? "is-passed" : "is-failed";
  }

  if (task.submissionStatus === StudentTaskSubmissionStatus.Submitted) {
    return "is-submitted";
  }

  return "is-pending";
}

function getStatusIconName(task: StudentCourseTaskListItem): string {
  if (task.submissionStatus === StudentTaskSubmissionStatus.Graded) {
    return task.isPassed ? "bi-hand-thumbs-up-fill" : "bi-hand-thumbs-down-fill";
  }

  if (task.submissionStatus === StudentTaskSubmissionStatus.Submitted) {
    return "bi-hand-thumbs-up-fill";
  }

  return "bi-clipboard2";
}

export default function StudentGlobalTaskRow({ task, tab }: StudentGlobalTaskRowProps) {
  const deliveryQuery = task.courseDeliveryId ? `?deliveryId=${task.courseDeliveryId}` : "";
  const taskHref = `#my-courses/${task.courseId}/tasks/${task.id}${deliveryQuery}`;
  const statusIconClass = getStatusIconClass(task);
  const statusIconName = getStatusIconName(task);

  const navigateToTask = () => {
    window.location.hash = taskHref;
  };

  const showGradedMeta = tab === "recent" || task.submissionStatus === StudentTaskSubmissionStatus.Graded;
  const showSubmittedDate =
    showGradedMeta ||
    task.submissionStatus === StudentTaskSubmissionStatus.Submitted;
  const showDueDate =
    tab === "pending" &&
    task.submissionStatus === StudentTaskSubmissionStatus.NotSubmitted;

  return (
    <article
      className="student-global-task-row"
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
      <div className={`student-global-task-row__icon ${statusIconClass}`} aria-hidden="true">
        <i className={`bi ${statusIconName}`} />
      </div>

      <div className="student-global-task-row__body">
        <strong className="student-global-task-row__title">{task.title}</strong>

        {task.maxPoints != null ? (
          <p className="student-global-task-row__meta">
            Punkty:{" "}
            <span
              className={
                task.earnedPoints != null ? "student-global-task-row__points-value" : undefined
              }
            >
              {task.earnedPoints != null ? task.earnedPoints : "—"}
            </span>{" "}
            (max: {task.maxPoints})
          </p>
        ) : null}

        <div className="student-global-task-row__dates">
          {showSubmittedDate ? (
            <span>Oddano: {formatTaskDateShort(task.submittedAt)}</span>
          ) : null}
          {showDueDate ? (
            <span>Termin: {formatTaskDueDate(task.dueDate)}</span>
          ) : null}
          {showGradedMeta ? (
            <span>Oceniono: {formatTaskDateShort(task.gradedAt)}</span>
          ) : null}
          {tab === "incomplete" && task.dueDate ? (
            <span>Termin: {formatTaskDueDate(task.dueDate)}</span>
          ) : null}
        </div>

        <span className="student-global-task-row__course">{task.courseTitle}</span>
      </div>
    </article>
  );
}
