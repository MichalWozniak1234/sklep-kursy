import { apiClient } from "@/api/axios";
import type {
  CreateTimeGridRequest,
  CreateTimeGridSemesterRangeRequest,
  TimeGrid,
  TimeGridCalendarDto,
  TimeGridSemesterRangeDto,
  UpdateTimeGridRequest,
  UpdateTimeGridSemesterRangeRequest,
} from "@/features/time-grids/types/timeGrid";
import { normalizeTimeGridCalendarDto } from "@/features/time-grids/utils/normalizeTimeGridCalendar";

export const timeGridApi = {
  async getAllTimeGrids(semesterId?: number | string | null): Promise<TimeGrid[]> {
    const query = semesterId ? `?semesterId=${semesterId}` : "";
    const response = await apiClient.get<TimeGrid[]>(`/timegrids${query}`);
    return response.data;
  },

  async getTimeGridCalendar(timeGridId: number, semesterId: number): Promise<TimeGridCalendarDto> {
    const response = await apiClient.get<TimeGridCalendarDto>(
      `/timegrids/${timeGridId}/semesters/${semesterId}/calendar`
    );
    return normalizeTimeGridCalendarDto(response.data);
  },

  async getTimeGridRanges(timeGridId: number, semesterId?: number): Promise<TimeGridSemesterRangeDto[]> {
    const query = semesterId != null ? `?semesterId=${semesterId}` : "";
    const response = await apiClient.get<TimeGridSemesterRangeDto[]>(
      `/timegrids/${timeGridId}/ranges${query}`
    );
    return response.data;
  },

  async createTimeGridRange(request: CreateTimeGridSemesterRangeRequest): Promise<TimeGridSemesterRangeDto> {
    const response = await apiClient.post<TimeGridSemesterRangeDto>(
      `/timegrids/${request.timeGridId}/ranges`,
      request
    );
    return response.data;
  },

  async updateTimeGridRange(request: UpdateTimeGridSemesterRangeRequest): Promise<TimeGridSemesterRangeDto> {
    const response = await apiClient.put<TimeGridSemesterRangeDto>(
      `/timegrids/${request.timeGridId}/ranges/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteTimeGridRange(rangeId: number): Promise<void> {
    await apiClient.delete(`/timegrids/ranges/${rangeId}`);
  },

  async createTimeGrid(request: CreateTimeGridRequest): Promise<TimeGrid> {
    const response = await apiClient.post<TimeGrid>("/timegrids", request);
    return response.data;
  },

  async updateTimeGrid(request: UpdateTimeGridRequest): Promise<TimeGrid> {
    const response = await apiClient.put<TimeGrid>(`/timegrids/${request.id}`, request);
    return response.data;
  },

  async deleteTimeGrid(id: number): Promise<void> {
    await apiClient.delete(`/timegrids/${id}`);
  },
};
