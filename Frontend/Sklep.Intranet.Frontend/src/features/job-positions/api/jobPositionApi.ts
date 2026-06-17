import { apiClient } from "@/api/axios";
import type {
  CreateJobPositionRequest,
  JobPosition,
  UpdateJobPositionRequest,
} from "@/features/job-positions/types/jobPosition";

export const jobPositionApi = {
  async getAllJobPositions(): Promise<JobPosition[]> {
    const response = await apiClient.get<JobPosition[]>("/jobpositions");
    return response.data;
  },

  async createJobPosition(request: CreateJobPositionRequest): Promise<JobPosition> {
    const response = await apiClient.post<JobPosition>("/jobpositions", request);
    return response.data;
  },

  async updateJobPosition(request: UpdateJobPositionRequest): Promise<JobPosition> {
    const response = await apiClient.put<JobPosition>(`/jobpositions/${request.id}`, request);
    return response.data;
  },

  async deleteJobPosition(id: number): Promise<void> {
    await apiClient.delete(`/jobpositions/${id}`);
  },
};
