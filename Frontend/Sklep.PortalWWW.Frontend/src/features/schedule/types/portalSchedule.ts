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
