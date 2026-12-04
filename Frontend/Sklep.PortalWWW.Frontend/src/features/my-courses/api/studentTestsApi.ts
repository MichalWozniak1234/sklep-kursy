import { apiClient } from "@/api/axios";
import type { PagedResult } from "@/types/paging";
import type { StudentCourseTestListItem } from "../types/studentTest";

export const STUDENT_TESTS_PAGE_SIZE = 20;

export const studentTestsApi = {
  async getMyTests(query: {
    page?: number;
    pageSize?: number;
  } = {}): Promise<PagedResult<StudentCourseTestListItem>> {
    const response = await apiClient.get<PagedResult<StudentCourseTestListItem>>(
      "/enrollments/me/tests",
      {
        params: {
          page: query.page ?? 1,
          pageSize: query.pageSize ?? STUDENT_TESTS_PAGE_SIZE,
        },
      },
    );
    return response.data;
  },

  async getAvailableTestsCount(): Promise<number> {
    const response = await apiClient.get<{ availableTestsCount: number }>(
      "/enrollments/me/available-tests-count",
    );
    return response.data.availableTestsCount;
  },
};
