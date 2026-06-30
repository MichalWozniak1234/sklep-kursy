export const StudentTaskSubmissionStatus = {
  NotSubmitted: 0,
  Submitted: 1,
  Graded: 2,
} as const;

export type StudentTaskSubmissionStatus =
  (typeof StudentTaskSubmissionStatus)[keyof typeof StudentTaskSubmissionStatus];

export interface StudentCourseTaskSubmissionAttachment {
  id: number;
  attachmentFileName: string;
  attachmentUrl: string;
  uploadedAt: string;
}

export interface StudentCourseTaskSubmission {
  id: number;
  textContent: string;
  attachments: StudentCourseTaskSubmissionAttachment[];
  submittedAt: string;
  isLate: boolean;
  earnedPoints: number | null;
  feedback: string;
  isPassed: boolean | null;
  gradedAt: string | null;
}

export interface StudentCourseTaskListItem {
  id: number;
  courseId: number;
  courseTitle: string;
  courseCode: string;
  courseDeliveryId: number;
  formName: string;
  title: string;
  dueDate: string | null;
  hasAttachment: boolean;
  submissionStatus: StudentTaskSubmissionStatus;
  isPassed: boolean | null;
  earnedPoints: number | null;
  maxPoints: number | null;
  submittedAt: string | null;
  gradedAt: string | null;
}

export interface StudentCourseTaskDetail {
  id: number;
  courseId: number;
  courseTitle: string;
  courseCode: string;
  courseDeliveryId: number;
  formName: string;
  title: string;
  content: string;
  dueDate: string | null;
  attachmentFileName: string;
  attachmentUrl: string;
  maxPoints: number | null;
  submissionStatus: StudentTaskSubmissionStatus;
  mySubmission: StudentCourseTaskSubmission | null;
}

export function formatTaskDueDate(dueDate: string | null | undefined): string {
  if (!dueDate) {
    return "—";
  }

  const date = new Date(dueDate);
  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatTaskDueDateIso(dueDate: string | null | undefined): string {
  if (!dueDate) {
    return "—";
  }

  const date = new Date(dueDate);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatTaskDateShort(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatTaskPointsLabel(
  earnedPoints: number | null | undefined,
  maxPoints: number | null | undefined,
): string | null {
  if (maxPoints == null) {
    return null;
  }

  if (earnedPoints != null) {
    return `${earnedPoints} (max: ${maxPoints})`;
  }

  return `— (max: ${maxPoints})`;
}

export function getTaskSubmissionStatusLabel(
  status: StudentTaskSubmissionStatus,
  isPassed: boolean | null | undefined,
): string {
  if (status === StudentTaskSubmissionStatus.Graded) {
    if (isPassed === true) {
      return "Zaliczone";
    }
    if (isPassed === false) {
      return "Niezaliczone";
    }
    return "Ocenione";
  }

  if (status === StudentTaskSubmissionStatus.Submitted) {
    return "Oddane";
  }

  return "Do oddania";
}

export function getTaskSubmissionStatusClass(
  status: StudentTaskSubmissionStatus,
  isPassed: boolean | null | undefined,
): string {
  if (status === StudentTaskSubmissionStatus.Graded) {
    return isPassed ? "course-task-status-passed" : "course-task-status-failed";
  }

  if (status === StudentTaskSubmissionStatus.Submitted) {
    return "course-task-status-submitted";
  }

  return "course-task-status-pending";
}
