import { apiClient } from "@/api/axios";
import type {
  CreateScheduleWeekTypeRequest,
  ScheduleWeekType,
  UpdateScheduleWeekTypeRequest,
} from "@/features/schedule-week-types/types/scheduleWeekType";

export const scheduleWeekTypeApi = {
  async getAllScheduleWeekTypes(): Promise<ScheduleWeekType[]> {
    const response = await apiClient.get<ScheduleWeekType[]>("/scheduleweektypes");
    return response.data;
  },

  async createScheduleWeekType(request: CreateScheduleWeekTypeRequest): Promise<ScheduleWeekType> {
    const response = await apiClient.post<ScheduleWeekType>("/scheduleweektypes", request);
    return response.data;
  },

  async updateScheduleWeekType(request: UpdateScheduleWeekTypeRequest): Promise<ScheduleWeekType> {
    const response = await apiClient.put<ScheduleWeekType>(
      `/scheduleweektypes/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteScheduleWeekType(id: number): Promise<void> {
    await apiClient.delete(`/scheduleweektypes/${id}`);
  },
};
