export interface PortalScheduleMeetingItem {
  id: number;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  courseDeliveryId: number;
  courseDeliveryFormName: string;
  startAt: string;
  endAt: string;
  roomName: string;
  lecturerFullName: string;
  status: number;
  statusLabel: string;
  topic: string;
  sourceKinds: string[];
}

export interface PortalScheduleWeekResponse {
  weekStartUtc: string;
  weekEndUtc: string;
  items: PortalScheduleMeetingItem[];
}

export interface PortalScheduleSemester {
  id: number;
  name: string;
  type: number;
  academicYearStart: number;
  academicYearEnd: number;
  isCurrent: boolean;
  startDate: string;
  endDate: string;
}

export interface PortalScheduleSemestersResponse {
  semesters: PortalScheduleSemester[];
  defaultSemesterId: number | null;
}

export interface PortalScheduleRangeResponse {
  semesterId: number;
  semesterName: string;
  rangeStartUtc: string;
  rangeEndUtc: string;
  items: PortalScheduleMeetingItem[];
}

export interface PortalScheduleFilterOption {
  id: number;
  label: string;
  meta: string;
}

export type PortalScheduleScope = "my" | "lecturer" | "group" | "room";
export type PortalScheduleFilterKind = "lecturers" | "groups" | "rooms";
