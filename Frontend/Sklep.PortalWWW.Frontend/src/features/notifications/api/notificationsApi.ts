import { apiClient } from "@/api/axios";
import type {
  PortalNotification,
  PortalNotificationUnreadCount,
} from "@/features/notifications/types/notification";

export const notificationsApi = {
  async getMyNotifications(take = 20): Promise<PortalNotification[]> {
    const response = await apiClient.get<PortalNotification[]>("/notifications", {
      params: { take },
    });
    return response.data;
  },

  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<PortalNotificationUnreadCount>(
      "/notifications/unread-count"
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
