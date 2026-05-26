import { apiClient } from "@/api/axios";
import type { MyCourseListItem } from "../types/myCourse";

export const myCoursesApi = {
  async getMyCourses(): Promise<MyCourseListItem[]> {
    const response = await apiClient.get<MyCourseListItem[]>("/enrollments/me");
    return response.data;
  },
};
