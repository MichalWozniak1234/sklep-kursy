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

  async createCourseDeliveryForm(request: CreateCourseDeliveryFormRequest): Promise<void> {
    await apiClient.post("/coursedeliveryforms", request);
  },

  async updateCourseDeliveryForm(request: UpdateCourseDeliveryFormRequest): Promise<void> {
    await apiClient.put(`/coursedeliveryforms/${request.id}`, request);
  },

  async deleteCourseDeliveryForm(id: number): Promise<void> {
    await apiClient.delete(`/coursedeliveryforms/${id}`);
  },
};
