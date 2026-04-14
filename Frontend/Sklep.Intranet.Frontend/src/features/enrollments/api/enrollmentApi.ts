import type { Enrollment, UpdateEnrollmentStatusRequest } from "@/features/enrollments/types/enrollment";
import { apiClient } from "@/api/axios";

export const enrollmentApi = {
  async getAllEnrollments(): Promise<Enrollment[]> {
    const response = await apiClient.get<Enrollment[]>("/enrollments");
    return response.data;
  },

  async getEnrollmentById(enrollmentId: number): Promise<Enrollment> {
    const response = await apiClient.get<Enrollment>(`/enrollments/${enrollmentId}`);
    return response.data;
  },

  async updateEnrollmentStatus(request: UpdateEnrollmentStatusRequest): Promise<void> {
    await apiClient.patch(`/enrollments/${request.id}/status`, request);
  },
};
