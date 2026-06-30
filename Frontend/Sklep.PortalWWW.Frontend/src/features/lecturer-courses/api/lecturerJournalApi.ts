import { apiClient } from "@/api/axios";
import type { LecturerCourseJournal } from "../types/lecturerJournal";

export const lecturerJournalApi = {
  async getJournal(courseId: number, deliveryId: number): Promise<LecturerCourseJournal> {
    const response = await apiClient.get<LecturerCourseJournal>(
      `/lecturer-courses/me/${courseId}/journal`,
      { params: { deliveryId } },
    );
    return response.data;
  },
};
