export type AttendanceStatusValue = 0 | 1 | 2 | null;

export interface LecturerCourseMeetingListItem {
  id: number;
  courseDeliveryId: number;
  formName: string;
  startAt: string;
  endAt: string;
  roomName: string;
  lecturerFullName: string;
  status: number;
  topic: string;
  attendanceRecordedCount: number;
  attendanceTotalCount: number;
  presentCount: number;
  absentCount: number;
  excusedCount: number;
  canEditAttendance: boolean;
}

export interface LecturerCourseMeetingDetail {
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
  status: number;
  topic: string;
  notes: string;
  canEditAttendance: boolean;
}

export interface LecturerCourseMeetingAttendanceRow {
  courseGroupMemberId: number;
  studentFullName: string;
  institutionalEmail: string;
  courseGroupName: string;
  status: AttendanceStatusValue;
  notes: string;
}

export interface LecturerCourseMeetingAttendanceSummary {
  totalStudents: number;
  recordedCount: number;
  presentCount: number;
  absentCount: number;
  excusedCount: number;
  unmarkedCount: number;
}

export interface LecturerCourseMeetingAttendanceSheet {
  meeting: LecturerCourseMeetingDetail;
  rows: LecturerCourseMeetingAttendanceRow[];
  summary: LecturerCourseMeetingAttendanceSummary;
}

export interface SaveLecturerMeetingAttendanceRow {
  courseGroupMemberId: number;
  status: AttendanceStatusValue;
  notes: string;
}

export interface SaveLecturerMeetingAttendanceRequest {
  rows: SaveLecturerMeetingAttendanceRow[];
}

export const MEETING_STATUS_LABELS: Record<number, string> = {
  0: "Zaplanowane",
  1: "Odwołane",
  2: "Zakończone",
  3: "Przełożone",
};

export const ATTENDANCE_STATUS_OPTIONS = [
  { value: null, label: "—" },
  { value: 0, label: "Obecny" },
  { value: 1, label: "Nieobecny" },
  { value: 2, label: "Usprawiedliwiony" },
] as const;
