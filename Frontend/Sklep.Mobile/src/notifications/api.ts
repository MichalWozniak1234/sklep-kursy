import { apiRequest } from '@/api';

export type PortalNotification = {
  id: number;
  title: string;
  body: string;
  type: string;
  linkUrl: string | null;
  sourceType: string | null;
  sourceId: number | null;
  courseId: number | null;
  courseTaskId: number | null;
  courseTestId: number | null;
  orderId: number | null;
  createdAtUtc: string;
  readAtUtc: string | null;
  isRead: boolean;
};

export type PortalNotificationPagedResult = {
  items: PortalNotification[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export function getMyNotifications(token: string, take = 30) {
  return apiRequest<PortalNotificationPagedResult>(
    `/notifications?take=${take}&page=1&pageSize=${take}`,
    { token },
  );
}

export function getUnreadNotificationsCount(token: string) {
  return apiRequest<{ count: number }>('/notifications/unread-count', { token });
}

export function markNotificationRead(token: string, id: number) {
  return apiRequest<void>(`/notifications/${id}/read`, { method: 'POST', token });
}

export function markAllNotificationsRead(token: string) {
  return apiRequest<void>('/notifications/read-all', { method: 'POST', token });
}
