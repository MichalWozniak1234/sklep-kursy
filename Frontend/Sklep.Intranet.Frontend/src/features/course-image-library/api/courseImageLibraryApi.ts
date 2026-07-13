import { apiClient } from "@/api/axios";
import type {
  CourseImageLibraryItem,
  UpdateCourseImageLibraryItemRequest,
} from "@/features/course-image-library/types/courseImageLibrary";

export const courseImageLibraryApi = {
  async getList(categoryId?: number | null): Promise<CourseImageLibraryItem[]> {
    const params: Record<string, string> = {};
    if (categoryId) {
      params.categoryId = String(categoryId);
    }

    const response = await apiClient.get<CourseImageLibraryItem[]>("/CourseImageLibrary", {
      params,
    });
    return response.data;
  },

  async upload(categoryId: number, file: File): Promise<CourseImageLibraryItem> {
    const formData = new FormData();
    formData.append("categoryId", String(categoryId));
    formData.append("file", file);

    const response = await apiClient.post<CourseImageLibraryItem>("/CourseImageLibrary", formData);
    return response.data;
  },

  async update(request: UpdateCourseImageLibraryItemRequest): Promise<CourseImageLibraryItem> {
    const response = await apiClient.put<CourseImageLibraryItem>(
      `/CourseImageLibrary/${request.id}`,
      request
    );
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/CourseImageLibrary/${id}`);
  },
};
