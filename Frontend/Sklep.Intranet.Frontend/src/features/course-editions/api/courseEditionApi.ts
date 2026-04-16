import { apiClient } from "@/api/axios";
import type {
  CourseEdition,
  CreateCourseEditionRequest,
  UpdateCourseEditionRequest,
} from "@/features/course-editions/types/courseEdition";

export const courseEditionApi = {
  async getAllCourseEditions(): Promise<CourseEdition[]> {
    const response = await apiClient.get<CourseEdition[]>("/courseeditions");
    return response.data;
  },

  async getCourseEditionById(courseEditionId: number): Promise<CourseEdition> {
    const response = await apiClient.get<CourseEdition>(
      `/courseeditions/${courseEditionId}`
    );
    return response.data;
  },

  async createCourseEdition(request: CreateCourseEditionRequest): Promise<void> {
    await apiClient.post("/courseeditions", request);
  },

  async updateCourseEdition(request: UpdateCourseEditionRequest): Promise<void> {
    await apiClient.put(`/courseeditions/${request.id}`, request);
  },

  async deleteCourseEdition(courseEditionId: number): Promise<void> {
    await apiClient.delete(`/courseeditions/${courseEditionId}`);
  },
};
