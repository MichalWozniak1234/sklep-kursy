import { apiClient } from "@/api/axios";
import type { StudentCourseTaskDetail, StudentCourseTaskListItem } from "../types/studentTask";

export type StudentGlobalTasksTab = "pending" | "recent" | "incomplete";

export const STUDENT_TASKS_PAGE_SIZE = 20;

export interface StudentGlobalTasksFilters {
  academicSemesterId?: number | null;
  studyPlanId?: number | null;
  programSemesterNumber?: number | null;
  tab: StudentGlobalTasksTab;
  limit?: number;
  page?: number;
  pageSize?: number;
}

export interface StudentGlobalTasksResult {
  items: StudentCourseTaskListItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const studentTasksApi = {
  async getGlobalTasks(filters: StudentGlobalTasksFilters): Promise<StudentGlobalTasksResult> {
    const response = await apiClient.get<StudentGlobalTasksResult>("/enrollments/me/tasks", {
      params: {
        academicSemesterId: filters.academicSemesterId ?? undefined,
        studyPlanId: filters.studyPlanId ?? undefined,
        programSemesterNumber: filters.programSemesterNumber ?? undefined,
        tab: filters.tab,
        limit: filters.limit ?? (filters.tab === "recent" ? 10 : undefined),
        page: filters.page ?? 1,
        pageSize: filters.pageSize ?? STUDENT_TASKS_PAGE_SIZE,
      },
    });
    return response.data;
  },

  async getAllTasks(): Promise<StudentCourseTaskListItem[]> {
    const response = await apiClient.get<StudentGlobalTasksResult>("/enrollments/me/tasks", {
      params: { page: 1, pageSize: STUDENT_TASKS_PAGE_SIZE },
    });
    return response.data.items;
  },

  async getTasks(courseId: number, deliveryId: number): Promise<StudentCourseTaskListItem[]> {
    const response = await apiClient.get<StudentCourseTaskListItem[]>(
      `/enrollments/me/courses/${courseId}/tasks`,
      { params: { deliveryId } },
    );
    return response.data;
  },

  async getTaskDetail(courseId: number, taskId: number): Promise<StudentCourseTaskDetail> {
    const response = await apiClient.get<StudentCourseTaskDetail>(
      `/enrollments/me/courses/${courseId}/tasks/${taskId}`,
    );
    return response.data;
  },

  async submitTask(
    courseId: number,
    taskId: number,
    textContent: string,
  ): Promise<StudentCourseTaskDetail> {
    const response = await apiClient.post<StudentCourseTaskDetail>(
      `/enrollments/me/courses/${courseId}/tasks/${taskId}/submission`,
      { textContent },
    );
    return response.data;
  },

  async uploadSubmissionAttachment(
    courseId: number,
    taskId: number,
    file: File,
  ): Promise<StudentCourseTaskDetail> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post<StudentCourseTaskDetail>(
      `/enrollments/me/courses/${courseId}/tasks/${taskId}/submission/attachment`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  },
};
