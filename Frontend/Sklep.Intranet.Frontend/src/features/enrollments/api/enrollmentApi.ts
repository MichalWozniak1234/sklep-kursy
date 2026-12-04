import type {
  Enrollment,
  EnrollmentListItem,
  UpdateEnrollmentStatusRequest,
} from "@/features/enrollments/types/enrollment";
import type {
  EnrollmentSortDirection,
  EnrollmentSortKey,
} from "@/features/enrollments/types/enrollmentForm";
import { apiClient } from "@/api/axios";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface EnrollmentListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: number;
  buyerProfileId?: number;
  subjectId?: number;
  semesterName?: string;
  sortKey?: EnrollmentSortKey;
  sortDirection?: EnrollmentSortDirection;
}

export const enrollmentApi = {
  async getEnrollmentList(query: EnrollmentListQuery = {}): Promise<PagedResult<EnrollmentListItem>> {
    const response = await apiClient.get<PagedResult<EnrollmentListItem>>("/enrollments", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        status: query.status,
        buyerProfileId: query.buyerProfileId,
        subjectId: query.subjectId,
        semesterName: query.semesterName || undefined,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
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
