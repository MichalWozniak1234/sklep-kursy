import { apiClient } from "@/api/axios";
import type { PortalScheduleWeekResponse } from "../types/portalSchedule";

export const portalScheduleApi = {
  async getMyWeek(weekStartUtc?: string): Promise<PortalScheduleWeekResponse> {
    const response = await apiClient.get<PortalScheduleWeekResponse>("/schedule/me/week", {
      params: weekStartUtc ? { weekStartUtc } : undefined,
    });
    return response.data;
  },
};
