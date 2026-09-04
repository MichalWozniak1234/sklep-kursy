import { apiClient } from "@/api/axios";
import type { PagedResult } from "@/types/paging";
import type {
  PortalNotification,
  PortalNotificationUnreadCount,
} from "@/features/notifications/types/notification";

export const NOTIFICATIONS_PAGE_SIZE = 20;

export const notificationsApi = {
  async getMyNotifications(query: {
    page?: number;
    pageSize?: number;
    take?: number;
  } = {}): Promise<PagedResult<PortalNotification>> {
    const response = await apiClient.get<PagedResult<PortalNotification>>("/notifications", {
      params: {
        page: query.take ? 1 : (query.page ?? 1),
        pageSize: query.take ?? query.pageSize ?? NOTIFICATIONS_PAGE_SIZE,
        take: query.take,
      },
    });
    return response.data;
  },

  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<PortalNotificationUnreadCount>(
      "/notifications/unread-count",
    );
    return response.data.count;
  },

  async markAsRead(id: number): Promise<void> {
    await apiClient.post(`/notifications/${id}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.post("/notifications/read-all");
  },
};
