export interface LecturerCourseJournalGradeItem {
  componentId: number;
  title: string;
  maxPoints: number;
  earnedPoints: number | null;
  recordedAt: string | null;
  isFromTask: boolean;
}

export interface LecturerCourseJournalAttendanceItem {
  meetingId: number;
  meetingLabel: string;
  startAt: string;
  status: number | null;
  recordedAt: string | null;
}

export interface LecturerCourseJournalStudentRow {
  courseGroupMemberId: number;
  studentFullName: string;
  institutionalEmail: string;
  courseGroupName: string;
  totalEarned: number;
  grades: LecturerCourseJournalGradeItem[];
  attendance: LecturerCourseJournalAttendanceItem[];
}

export interface LecturerCourseJournal {
  courseId: number;
  courseDeliveryId: number;
  formName: string;
  students: LecturerCourseJournalStudentRow[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export const ATTENDANCE_STATUS_LABELS: Record<string, string> = {
  unmarked: "Nieoznaczono",
  "0": "Obecny",
  "1": "Nieobecny",
  "2": "Usprawiedliwiony",
};

export function getJournalAttendanceLabel(status: number | null): string {
  if (status === null) {
    return ATTENDANCE_STATUS_LABELS.unmarked;
  }

  return ATTENDANCE_STATUS_LABELS[String(status)] ?? "Nieoznaczono";
}

export function formatJournalDateTime(value: string | null): string {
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

export function formatPointsValue(value: number | null | undefined, max: number): string {
  if (value === null || value === undefined) {
    return `—/${max}`;
  }

  return `${Number.isInteger(value) ? value : value.toFixed(1).replace(".", ",")}/${max}`;
}
