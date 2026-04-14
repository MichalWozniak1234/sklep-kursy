import axios from "axios";
import type { Enrollment, UpdateEnrollmentStatusRequest } from "../types/enrollment";

const apiClient = axios.create({
  baseURL: "https://localhost:7279/api",
  headers: {
    "Content-Type": "application/json",
  },
});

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
