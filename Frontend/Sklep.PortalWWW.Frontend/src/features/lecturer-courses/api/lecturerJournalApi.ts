import { apiClient } from "@/api/axios";
import type { LecturerCourseJournal } from "../types/lecturerJournal";

export const LECTURER_JOURNAL_PAGE_SIZE = 40;

export const lecturerJournalApi = {
  async getJournal(
    courseId: number,
    deliveryId: number,
    query: { page?: number; pageSize?: number } = {},
  ): Promise<LecturerCourseJournal> {
    const response = await apiClient.get<LecturerCourseJournal>(
      `/lecturer-courses/me/${courseId}/journal`,
      {
        params: {
          deliveryId,
          page: query.page ?? 1,
          pageSize: query.pageSize ?? LECTURER_JOURNAL_PAGE_SIZE,
        },
      },
    );
    return response.data;
  },
};
