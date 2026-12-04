import { apiClient } from "@/api/axios";
import type { CourseDeliveryMaterialLibrary } from "../types";

export const studentCourseMaterialsApi = {
  async getLibrary(courseId: number, deliveryId: number): Promise<CourseDeliveryMaterialLibrary> {
    const response = await apiClient.get<CourseDeliveryMaterialLibrary>(
      `/enrollments/me/courses/${courseId}/materials`,
      { params: { deliveryId } },
    );
    return response.data;
  },
};
