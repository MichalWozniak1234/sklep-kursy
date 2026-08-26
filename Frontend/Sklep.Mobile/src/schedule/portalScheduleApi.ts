import { apiRequest } from '@/api';

export type PortalScheduleMeetingItem = {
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
};

export type PortalScheduleWeekResponse = {
  weekStartUtc: string;
  weekEndUtc: string;
  items: PortalScheduleMeetingItem[];
};

export function getMyScheduleWeek(token: string, weekStartUtc?: string) {
  const query = weekStartUtc ? `?weekStartUtc=${encodeURIComponent(weekStartUtc)}` : '';
  return apiRequest<PortalScheduleWeekResponse>(`/schedule/me/week${query}`, { token });
}
