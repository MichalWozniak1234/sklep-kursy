export interface PortalNotification {
  id: number;
  title: string;
  body: string;
  type: string;
  linkUrl: string;
  sourceType: string;
  sourceId: number | null;
  courseId: number | null;
  courseTaskId: number | null;
  courseTestId: number | null;
  orderId: number | null;
  createdAtUtc: string;
  readAtUtc: string | null;
  isRead: boolean;
}

export interface PortalNotificationUnreadCount {
  count: number;
}
