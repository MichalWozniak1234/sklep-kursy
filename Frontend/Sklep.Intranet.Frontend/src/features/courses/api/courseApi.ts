import { apiClient } from "@/api/axios";
import type {
  Course,
  CourseListItem,
  CoursePickerItem,
  CourseStatusSyncResult,
  CreateCourseRequest,
  UpdateCourseRequest,
} from "@/features/courses/types/course";
import type { CourseSortDirection, CourseSortKey } from "@/features/courses/types/courseForm";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface CourseListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  subjectId?: number;
  semesterId?: number;
  status?: number;
  isActive?: boolean;
  sortKey?: CourseSortKey;
  sortDirection?: CourseSortDirection;
}

export const courseApi = {
  async getCourseList(query: CourseListQuery = {}): Promise<PagedResult<CourseListItem>> {
    const response = await apiClient.get<PagedResult<CourseListItem>>("/courses", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        subjectId: query.subjectId,
        semesterId: query.semesterId,
        status: query.status,
        isActive: query.isActive,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
    return response.data;
  },

  async getCourseLookupList(): Promise<CourseListItem[]> {
    const response = await apiClient.get<CourseListItem[]>("/courses/lookup");
    return response.data;
  },

  async getCoursePickerItems(): Promise<CoursePickerItem[]> {
    const response = await apiClient.get<CoursePickerItem[]>("/courses/picker");
    return response.data;
  },

  async getCourseFormById(courseId: number): Promise<Course> {
    const response = await apiClient.get<Course>(`/courses/${courseId}`);
    return response.data;
  },

  async createCourse(request: CreateCourseRequest): Promise<Course> {
    const response = await apiClient.post<Course>("/courses", request);
    return response.data;
  },

  async updateCourse(request: UpdateCourseRequest): Promise<Course> {
    const response = await apiClient.put<Course>(`/courses/${request.id}`, request);
    return response.data;
  },

  async deleteCourse(courseId: number): Promise<void> {
    await apiClient.delete(`/courses/${courseId}`);
  },

  async checkCodeUnique(code: string, excludeId?: number | null): Promise<boolean> {
    const params: Record<string, string> = { code };
    if (excludeId) {
      params.excludeId = excludeId.toString();
    }
    const response = await apiClient.get<{ isUnique: boolean }>("/courses/check-code", { params });
    return response.data.isUnique;
  },

  async uploadCourseImage(courseId: number, file: File): Promise<Course> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post<Course>(`/courses/${courseId}/image`, formData);
    return response.data;
  },

  async deleteCourseImage(courseId: number): Promise<Course> {
    const response = await apiClient.delete<Course>(`/courses/${courseId}/image`);
    return response.data;
  },

  async selectCourseImageFromLibrary(courseId: number, imageId: number): Promise<Course> {
    const response = await apiClient.post<Course>(`/courses/${courseId}/image-library`, {
      imageId,
    });
    return response.data;
  },

  async randomizeCourseImage(courseId: number): Promise<Course> {
    const response = await apiClient.post<Course>(`/courses/${courseId}/random-image`);
    return response.data;
  },

  async generateCourseAiImage(courseId: number): Promise<Course> {
    const response = await apiClient.post<Course>(`/courses/${courseId}/ai-image`);
    return response.data;
  },

  async syncStatuses(): Promise<CourseStatusSyncResult> {
    const response = await apiClient.post<CourseStatusSyncResult>("/courses/sync-statuses");
    return response.data;
  },
};
