import { apiClient } from "@/api/axios";
import type {
  Faculty,
  CreateFacultyRequest,
  UpdateFacultyRequest,
} from "@/features/faculties/types/faculty";

export const facultyApi = {
  async getAllFaculties(): Promise<Faculty[]> {
    const response = await apiClient.get<Faculty[]>("/faculties");
    return response.data;
  },

  async createFaculty(request: CreateFacultyRequest): Promise<Faculty> {
    const response = await apiClient.post<Faculty>("/faculties", request);
    return response.data;
  },

  async updateFaculty(request: UpdateFacultyRequest): Promise<Faculty> {
    const response = await apiClient.put<Faculty>(
      `/faculties/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteFaculty(id: number): Promise<void> {
    await apiClient.delete(`/faculties/${id}`);
  },
};
