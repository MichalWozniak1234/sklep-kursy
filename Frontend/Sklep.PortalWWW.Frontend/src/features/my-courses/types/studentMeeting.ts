export type StudentAttendanceStatusValue = 0 | 1 | 2 | null;

export interface StudentCourseMeetingListItem {
  id: number;
  courseDeliveryId: number;
  formName: string;
  startAt: string;
  endAt: string;
  roomName: string;
  lecturerFullName: string;
  meetingStatus: number;
  topic: string;
  myAttendanceStatus: StudentAttendanceStatusValue;
  myAttendanceNotes: string;
}

export interface StudentCourseMeetingDetail {
  id: number;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  courseDeliveryId: number;
  formName: string;
  startAt: string;
  endAt: string;
  roomName: string;
  lecturerFullName: string;
  deliveryModeName: string;
  meetingStatus: number;
  topic: string;
  notes: string;
  myAttendanceStatus: StudentAttendanceStatusValue;
  myAttendanceNotes: string;
}

export interface StudentCourseAttendanceStats {
  meetingsCount: number;
  presentCount: number;
  absenceCount: number;
  excusedCount: number;
  unmarkedCount: number;
}

export const STUDENT_ATTENDANCE_STATUS_LABELS: Record<string, string> = {
  unmarked: "Nieoznaczono",
  "0": "Obecny",
  "1": "Nieobecny",
  "2": "Usprawiedliwiony",
};

export function getStudentAttendanceStatusLabel(status: StudentAttendanceStatusValue): string {
  if (status === null) {
    return STUDENT_ATTENDANCE_STATUS_LABELS.unmarked;
  }

  return STUDENT_ATTENDANCE_STATUS_LABELS[String(status)] ?? "Nieoznaczono";
}

export function getStudentAttendanceBadgeClass(status: StudentAttendanceStatusValue): string {
  if (status === 0) {
    return "student-attendance-badge student-attendance-badge-present";
  }

  if (status === 1) {
    return "student-attendance-badge student-attendance-badge-absent";
  }

  if (status === 2) {
    return "student-attendance-badge student-attendance-badge-excused";
  }

  return "student-attendance-badge student-attendance-badge-unmarked";
}
