import { apiClient } from "@/api/axios";
import type {
  StudentCourseAttendanceStats,
  StudentCourseMeetingDetail,
  StudentCourseMeetingListItem,
} from "../types/studentMeeting";

export const studentMeetingsApi = {
  async getMeetings(
    courseId: number,
    deliveryId?: number,
  ): Promise<StudentCourseMeetingListItem[]> {
    const response = await apiClient.get<StudentCourseMeetingListItem[]>(
      `/enrollments/me/courses/${courseId}/meetings`,
      {
        params: deliveryId ? { deliveryId } : undefined,
      },
    );
    return response.data;
  },

  async getMeetingDetail(
    courseId: number,
    meetingId: number,
  ): Promise<StudentCourseMeetingDetail> {
    const response = await apiClient.get<StudentCourseMeetingDetail>(
      `/enrollments/me/courses/${courseId}/meetings/${meetingId}`,
    );
    return response.data;
  },

  async getAttendanceStats(
    courseId: number,
    deliveryId?: number,
  ): Promise<StudentCourseAttendanceStats> {
    const response = await apiClient.get<StudentCourseAttendanceStats>(
      `/enrollments/me/courses/${courseId}/attendance-stats`,
      {
        params: deliveryId ? { deliveryId } : undefined,
      },
    );
    return response.data;
  },
};
