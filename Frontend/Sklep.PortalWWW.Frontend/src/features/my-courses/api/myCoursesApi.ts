import { apiClient } from "@/api/axios";
import type { MyCourseDetail, MyCourseListItem } from "../types/myCourse";

export const myCoursesApi = {
  async getMyCourses(): Promise<MyCourseListItem[]> {
    const response = await apiClient.get<MyCourseListItem[]>("/enrollments/me");
    return response.data;
  },

  async getMyCourseDetail(courseId: number): Promise<MyCourseDetail> {
    const response = await apiClient.get<MyCourseDetail>(`/enrollments/me/courses/${courseId}`);
    return response.data;
  },
};
