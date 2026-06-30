import { apiClient } from "@/api/axios";
import type {
  CreateLecturerCourseGradeComponentRequest,
  LecturerCourseGradeComponent,
  LecturerCourseGradeSheet,
  LecturerCourseGradeStats,
  SaveLecturerCourseGradeRequest,
  UpdateLecturerCourseGradeComponentRequest,
} from "../types/lecturerGrade";

export const lecturerGradesApi = {
  async getComponents(
    courseId: number,
    deliveryId: number,
  ): Promise<LecturerCourseGradeComponent[]> {
    const response = await apiClient.get<LecturerCourseGradeComponent[]>(
      `/lecturer-courses/me/${courseId}/grades/components`,
      { params: { deliveryId } },
    );
    return response.data;
  },

  async createComponent(
    courseId: number,
    request: CreateLecturerCourseGradeComponentRequest,
  ): Promise<LecturerCourseGradeComponent> {
    const response = await apiClient.post<LecturerCourseGradeComponent>(
      `/lecturer-courses/me/${courseId}/grades/components`,
      request,
    );
    return response.data;
  },

  async updateComponent(
    courseId: number,
    componentId: number,
    request: UpdateLecturerCourseGradeComponentRequest,
  ): Promise<LecturerCourseGradeComponent> {
    const response = await apiClient.put<LecturerCourseGradeComponent>(
      `/lecturer-courses/me/${courseId}/grades/components/${componentId}`,
      request,
    );
    return response.data;
  },

  async deleteComponent(courseId: number, componentId: number): Promise<void> {
    await apiClient.delete(`/lecturer-courses/me/${courseId}/grades/components/${componentId}`);
  },

  async getGradeSheet(courseId: number, deliveryId: number): Promise<LecturerCourseGradeSheet> {
    const response = await apiClient.get<LecturerCourseGradeSheet>(
      `/lecturer-courses/me/${courseId}/grades`,
      { params: { deliveryId } },
    );
    return response.data;
  },

  async saveGrades(
    courseId: number,
    deliveryId: number,
    request: SaveLecturerCourseGradeRequest,
  ): Promise<LecturerCourseGradeSheet> {
    const response = await apiClient.put<LecturerCourseGradeSheet>(
      `/lecturer-courses/me/${courseId}/grades`,
      request,
      { params: { deliveryId } },
    );
    return response.data;
  },

  async getGradeStats(courseId: number, deliveryId: number): Promise<LecturerCourseGradeStats> {
    const response = await apiClient.get<LecturerCourseGradeStats>(
      `/lecturer-courses/me/${courseId}/grade-stats`,
      { params: { deliveryId } },
    );
    return response.data;
  },
};
