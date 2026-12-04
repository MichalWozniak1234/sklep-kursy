import { apiClient } from "@/api/axios";
import type {
  CourseDeliveryMaterialFolder,
  CourseDeliveryMaterialItem,
  CourseDeliveryMaterialLibrary,
} from "../types";

export const lecturerCourseMaterialsApi = {
  async getLibrary(courseId: number, deliveryId: number): Promise<CourseDeliveryMaterialLibrary> {
    const response = await apiClient.get<CourseDeliveryMaterialLibrary>(
      `/lecturer-courses/me/${courseId}/materials`,
      { params: { deliveryId } },
    );
    return response.data;
  },

  async createFolder(
    courseId: number,
    request: { courseDeliveryId: number; parentFolderId?: number | null; name: string },
  ): Promise<CourseDeliveryMaterialFolder> {
    const response = await apiClient.post<CourseDeliveryMaterialFolder>(
      `/lecturer-courses/me/${courseId}/material-folders`,
      request,
    );
    return response.data;
  },

  async updateFolder(
    courseId: number,
    folderId: number,
    request: {
      name?: string;
      parentFolderId?: number | null;
      moveToRoot?: boolean;
      sortOrder?: number;
    },
  ): Promise<CourseDeliveryMaterialFolder> {
    const response = await apiClient.put<CourseDeliveryMaterialFolder>(
      `/lecturer-courses/me/${courseId}/material-folders/${folderId}`,
      request,
    );
    return response.data;
  },

  async deleteFolder(courseId: number, folderId: number): Promise<void> {
    await apiClient.delete(`/lecturer-courses/me/${courseId}/material-folders/${folderId}`);
  },

  async uploadMaterial(
    courseId: number,
    deliveryId: number,
    file: File,
    folderId?: number | null,
    title?: string,
  ): Promise<CourseDeliveryMaterialItem> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post<CourseDeliveryMaterialItem>(
      `/lecturer-courses/me/${courseId}/materials`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        params: {
          deliveryId,
          folderId: folderId ?? undefined,
          title: title || undefined,
        },
      },
    );
    return response.data;
  },

  async updateMaterial(
    courseId: number,
    materialId: number,
    request: {
      title?: string;
      folderId?: number | null;
      moveToRoot?: boolean;
      sortOrder?: number;
      isPublished?: boolean;
    },
  ): Promise<CourseDeliveryMaterialItem> {
    const response = await apiClient.put<CourseDeliveryMaterialItem>(
      `/lecturer-courses/me/${courseId}/materials/${materialId}`,
      request,
    );
    return response.data;
  },

  async deleteMaterial(courseId: number, materialId: number): Promise<void> {
    await apiClient.delete(`/lecturer-courses/me/${courseId}/materials/${materialId}`);
  },
};
