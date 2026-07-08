import { apiClient } from "@/api/axios";
import type {
  CreateScheduleStandardBlockRequest,
  ScheduleStandardBlock,
  UpdateScheduleStandardBlockRequest,
} from "@/features/schedule-standard-blocks/types/scheduleStandardBlock";

export const scheduleStandardBlockApi = {
  async getAllScheduleStandardBlocks(): Promise<ScheduleStandardBlock[]> {
    const response = await apiClient.get<ScheduleStandardBlock[]>("/schedulestandardblocks");
    return response.data;
  },

  async createScheduleStandardBlock(
    request: CreateScheduleStandardBlockRequest
  ): Promise<ScheduleStandardBlock> {
    const response = await apiClient.post<ScheduleStandardBlock>("/schedulestandardblocks", request);
    return response.data;
  },

  async updateScheduleStandardBlock(
    request: UpdateScheduleStandardBlockRequest
  ): Promise<ScheduleStandardBlock> {
    const response = await apiClient.put<ScheduleStandardBlock>(
      `/schedulestandardblocks/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteScheduleStandardBlock(id: number): Promise<void> {
    await apiClient.delete(`/schedulestandardblocks/${id}`);
  },
};
