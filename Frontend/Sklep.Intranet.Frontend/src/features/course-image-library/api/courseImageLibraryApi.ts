import { apiClient } from "@/api/axios";
import type {
  CourseImageLibraryItem,
  UpdateCourseImageLibraryItemRequest,
} from "@/features/course-image-library/types/courseImageLibrary";
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface CourseImageLibraryListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: number | null;
  isActive?: boolean;
  sortKey?: string;
  sortDirection?: SortDirection;
}

export const courseImageLibraryApi = {
  async getList(query: CourseImageLibraryListQuery = {}): Promise<PagedResult<CourseImageLibraryItem>> {
    const response = await apiClient.get<PagedResult<CourseImageLibraryItem>>("/CourseImageLibrary", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        categoryId: query.categoryId || undefined,
        isActive: query.isActive,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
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
