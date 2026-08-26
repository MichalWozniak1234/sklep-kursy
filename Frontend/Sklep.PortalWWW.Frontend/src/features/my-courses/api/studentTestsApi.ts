import { apiClient } from "@/api/axios";
import type { StudentCourseTestListItem } from "../types/studentTest";

export const studentTestsApi = {
  async getMyTests(): Promise<StudentCourseTestListItem[]> {
    const response = await apiClient.get<StudentCourseTestListItem[]>("/enrollments/me/tests");
    return response.data;
  },
};
