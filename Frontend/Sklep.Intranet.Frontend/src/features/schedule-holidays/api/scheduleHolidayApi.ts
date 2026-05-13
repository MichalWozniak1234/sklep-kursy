import { apiClient } from "@/api/axios";
import type {
  CreateScheduleHolidayRequest,
  ScheduleHoliday,
  UpdateScheduleHolidayRequest,
} from "@/features/schedule-holidays/types/scheduleHoliday";

export const scheduleHolidayApi = {
  async getAllScheduleHolidays(): Promise<ScheduleHoliday[]> {
    const response = await apiClient.get<ScheduleHoliday[]>("/scheduleholidays");
    return response.data;
  },

  async createScheduleHoliday(request: CreateScheduleHolidayRequest): Promise<ScheduleHoliday> {
    const response = await apiClient.post<ScheduleHoliday>("/scheduleholidays", request);
    return response.data;
  },

  async updateScheduleHoliday(
    request: UpdateScheduleHolidayRequest
  ): Promise<ScheduleHoliday> {
    const response = await apiClient.put<ScheduleHoliday>(
      `/scheduleholidays/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteScheduleHoliday(id: number): Promise<void> {
    await apiClient.delete(`/scheduleholidays/${id}`);
  },
};
