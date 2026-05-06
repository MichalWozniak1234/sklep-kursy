import { apiClient } from "@/api/axios";
import type {
  Course,
  CourseListItem,
  CreateCourseRequest,
  UpdateCourseRequest,
} from "@/features/courses/types/course";

export const courseApi = {
  async getAllCourses(): Promise<CourseListItem[]> {
    const response = await apiClient.get<CourseListItem[]>("/courses");
    return response.data;
  },

  async getCourseById(courseId: number): Promise<Course> {
    const response = await apiClient.get<Course>(`/courses/${courseId}`);
    return response.data;
  },

  async createCourse(request: CreateCourseRequest): Promise<Course> {
    const response = await apiClient.post<Course>("/courses", request);
    return response.data;
  },

  async updateCourse(request: UpdateCourseRequest): Promise<Course> {
    const response = await apiClient.put<Course>(`/courses/${request.id}`, request);
    return response.data;
  },

  async deleteCourse(courseId: number): Promise<void> {
    await apiClient.delete(`/courses/${courseId}`);
  },
};
