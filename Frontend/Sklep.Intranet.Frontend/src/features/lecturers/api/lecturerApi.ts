import { apiClient } from "@/api/axios";
import type {
  CreateLecturerRequest,
  Lecturer,
  LecturerListItem,
  LecturerPickerItem,
  UpdateLecturerRequest,
} from "@/features/lecturers/types/lecturer";
import type { LecturerSortKey } from "@/features/lecturers/types/lecturerForm";
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface LecturerListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  firstName?: string;
  lastName?: string;
  lecturerTitleId?: number;
  sortKey?: LecturerSortKey;
  sortDirection?: SortDirection;
}

export const lecturerApi = {
  async getLecturerList(query: LecturerListQuery = {}): Promise<PagedResult<LecturerListItem>> {
    const response = await apiClient.get<PagedResult<LecturerListItem>>("/lecturers", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        firstName: query.firstName || undefined,
        lastName: query.lastName || undefined,
        lecturerTitleId: query.lecturerTitleId,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
    return response.data;
  },

  async getLecturerPickerList(
    query: { page?: number; pageSize?: number; search?: string } = {}
  ): Promise<PagedResult<LecturerPickerItem>> {
    const response = await apiClient.get<PagedResult<LecturerPickerItem>>("/lecturers/picker", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
      },
    });
    return response.data;
  },

  async getLecturerPickerItems(): Promise<LecturerPickerItem[]> {
    const response = await apiClient.get<LecturerPickerItem[]>("/lecturers/picker/all");
    return response.data;
  },

  async getLecturerFormById(lecturerId: number): Promise<Lecturer> {
    const response = await apiClient.get<Lecturer>(`/lecturers/${lecturerId}`);
    return response.data;
  },

  async createLecturer(request: CreateLecturerRequest): Promise<Lecturer> {
    const response = await apiClient.post<Lecturer>("/lecturers", request);
    return response.data;
  },

  async updateLecturer(request: UpdateLecturerRequest): Promise<Lecturer> {
    const response = await apiClient.put<Lecturer>(`/lecturers/${request.id}`, request);
    return response.data;
  },

  async deleteLecturer(lecturerId: number): Promise<void> {
    await apiClient.delete(`/lecturers/${lecturerId}`);
  },
};
