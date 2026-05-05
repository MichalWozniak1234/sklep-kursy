import { apiClient } from "@/api/axios";
import type {
  CourseDeliveryForm,
  CreateCourseDeliveryFormRequest,
  UpdateCourseDeliveryFormRequest,
} from "@/features/course-delivery-forms/types/courseDeliveryForm";

export const courseDeliveryFormApi = {
  async getAllCourseDeliveryForms(): Promise<CourseDeliveryForm[]> {
    const response = await apiClient.get<CourseDeliveryForm[]>("/coursedeliveryforms");
    return response.data;
  },

  async createCourseDeliveryForm(request: CreateCourseDeliveryFormRequest): Promise<CourseDeliveryForm> {
    const response = await apiClient.post<CourseDeliveryForm>("/coursedeliveryforms", request);
    return response.data;
  },

  async updateCourseDeliveryForm(request: UpdateCourseDeliveryFormRequest): Promise<CourseDeliveryForm> {
    const response = await apiClient.put<CourseDeliveryForm>(
      `/coursedeliveryforms/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteCourseDeliveryForm(id: number): Promise<void> {
    await apiClient.delete(`/coursedeliveryforms/${id}`);
  },
};
