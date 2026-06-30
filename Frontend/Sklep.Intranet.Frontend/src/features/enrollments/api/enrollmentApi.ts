import type {
  Enrollment,
  EnrollmentListItem,
  UpdateEnrollmentStatusRequest,
} from "@/features/enrollments/types/enrollment";
import { apiClient } from "@/api/axios";

export const enrollmentApi = {
  async getEnrollmentList(): Promise<EnrollmentListItem[]> {
    const response = await apiClient.get<EnrollmentListItem[]>("/enrollments");
    return response.data;
  },

  async getEnrollmentFormById(enrollmentId: number): Promise<Enrollment> {
    const response = await apiClient.get<Enrollment>(`/enrollments/${enrollmentId}`);
    return response.data;
  },

  async updateEnrollmentStatus(request: UpdateEnrollmentStatusRequest): Promise<void> {
    await apiClient.patch(`/enrollments/${request.id}/status`, request);
  },
};
