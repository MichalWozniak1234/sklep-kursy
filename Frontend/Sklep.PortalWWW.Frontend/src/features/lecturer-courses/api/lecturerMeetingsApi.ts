import { apiClient } from "@/api/axios";
import type {
  LecturerCourseMeetingAttendanceSheet,
  LecturerCourseMeetingListItem,
  SaveLecturerMeetingAttendanceRequest,
} from "../types/lecturerMeeting";

export const lecturerMeetingsApi = {
  async getMeetings(
    courseId: number,
    deliveryId?: number,
  ): Promise<LecturerCourseMeetingListItem[]> {
    const response = await apiClient.get<LecturerCourseMeetingListItem[]>(
      `/lecturer-courses/me/${courseId}/meetings`,
      {
        params: deliveryId ? { deliveryId } : undefined,
      },
    );
    return response.data;
  },

  async getAttendanceSheet(
    courseId: number,
    meetingId: number,
  ): Promise<LecturerCourseMeetingAttendanceSheet> {
    const response = await apiClient.get<LecturerCourseMeetingAttendanceSheet>(
      `/lecturer-courses/me/${courseId}/meetings/${meetingId}/attendance`,
    );
    return response.data;
  },

  async saveAttendance(
    courseId: number,
    meetingId: number,
    request: SaveLecturerMeetingAttendanceRequest,
  ): Promise<LecturerCourseMeetingAttendanceSheet> {
    const response = await apiClient.put<LecturerCourseMeetingAttendanceSheet>(
      `/lecturer-courses/me/${courseId}/meetings/${meetingId}/attendance`,
      request,
    );
    return response.data;
  },
};
