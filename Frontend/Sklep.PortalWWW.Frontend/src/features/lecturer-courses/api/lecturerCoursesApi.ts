import { apiClient } from "@/api/axios";
import type { LecturerCourseDetail, LecturerCourseListItem } from "../types/lecturerCourse";

export const lecturerCoursesApi = {
  async getMyCourses(): Promise<LecturerCourseListItem[]> {
    const response = await apiClient.get<LecturerCourseListItem[]>("/lecturer-courses/me");
    return response.data;
  },

  async getMyCourseDetail(courseId: number): Promise<LecturerCourseDetail> {
    const response = await apiClient.get<LecturerCourseDetail>(`/lecturer-courses/me/${courseId}`);
    return response.data;
  },
};
