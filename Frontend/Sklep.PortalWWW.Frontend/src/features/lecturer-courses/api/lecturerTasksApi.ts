import { apiClient } from "@/api/axios";
import type { PagedResult } from "@/types/paging";
import type {
  CreateLecturerCourseTaskRequest,
  CreateLecturerCourseTestRequest,
  GradeLecturerCourseTaskSubmissionRequest,
  LecturerCourseTaskDetail,
  LecturerCourseTaskListItem,
  LecturerCourseTaskSubmissionDetail,
  LecturerCourseTaskSubmissionsSummary,
  LecturerCourseTestDetail,
  LecturerCourseTestListItem,
  UpdateLecturerCourseTaskRequest,
  UpdateLecturerCourseTestRequest,
} from "../types/lecturerTask";

export const lecturerTasksApi = {
  async getTasks(courseId: number, deliveryId: number): Promise<LecturerCourseTaskListItem[]> {
    const response = await apiClient.get<LecturerCourseTaskListItem[]>(
      `/lecturer-courses/me/${courseId}/tasks`,
      { params: { deliveryId } },
    );
    return response.data;
  },

  async getTaskDetail(courseId: number, taskId: number): Promise<LecturerCourseTaskDetail> {
    const response = await apiClient.get<LecturerCourseTaskDetail>(
      `/lecturer-courses/me/${courseId}/tasks/${taskId}`,
    );
    return response.data;
  },

  async createTask(
    courseId: number,
    request: CreateLecturerCourseTaskRequest,
  ): Promise<LecturerCourseTaskDetail> {
    const response = await apiClient.post<LecturerCourseTaskDetail>(
      `/lecturer-courses/me/${courseId}/tasks`,
      request,
    );
    return response.data;
  },

  async updateTask(
    courseId: number,
    taskId: number,
    request: UpdateLecturerCourseTaskRequest,
  ): Promise<LecturerCourseTaskDetail> {
    const response = await apiClient.put<LecturerCourseTaskDetail>(
      `/lecturer-courses/me/${courseId}/tasks/${taskId}`,
      request,
    );
    return response.data;
  },

  async deleteTask(courseId: number, taskId: number): Promise<void> {
    await apiClient.delete(`/lecturer-courses/me/${courseId}/tasks/${taskId}`);
  },

  async uploadTaskAttachment(
    courseId: number,
    taskId: number,
    file: File,
  ): Promise<LecturerCourseTaskDetail> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post<LecturerCourseTaskDetail>(
      `/lecturer-courses/me/${courseId}/tasks/${taskId}/attachment`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  },

  async getTaskSubmissions(
    courseId: number,
    taskId: number,
  ): Promise<LecturerCourseTaskSubmissionsSummary> {
    const response = await apiClient.get<LecturerCourseTaskSubmissionsSummary>(
      `/lecturer-courses/me/${courseId}/tasks/${taskId}/submissions`,
    );
    return response.data;
  },

  async getTaskSubmissionDetail(
    courseId: number,
    taskId: number,
    submissionId: number,
  ): Promise<LecturerCourseTaskSubmissionDetail> {
    const response = await apiClient.get<LecturerCourseTaskSubmissionDetail>(
      `/lecturer-courses/me/${courseId}/tasks/${taskId}/submissions/${submissionId}`,
    );
    return response.data;
  },

  async gradeTaskSubmission(
    courseId: number,
    taskId: number,
    submissionId: number,
    request: GradeLecturerCourseTaskSubmissionRequest,
  ): Promise<LecturerCourseTaskSubmissionDetail> {
    const response = await apiClient.put<LecturerCourseTaskSubmissionDetail>(
      `/lecturer-courses/me/${courseId}/tasks/${taskId}/submissions/${submissionId}/grade`,
      request,
    );
    return response.data;
  },
};

export const LECTURER_TESTS_PAGE_SIZE = 20;

export const lecturerTestsApi = {
  async getAllTests(query: {
    page?: number;
    pageSize?: number;
  } = {}): Promise<PagedResult<LecturerCourseTestListItem>> {
    const response = await apiClient.get<PagedResult<LecturerCourseTestListItem>>(
      "/lecturer-courses/me/tests",
      {
        params: {
          page: query.page ?? 1,
          pageSize: query.pageSize ?? LECTURER_TESTS_PAGE_SIZE,
        },
      },
    );
    return response.data;
  },

  async getTests(courseId: number): Promise<LecturerCourseTestListItem[]> {
    const response = await apiClient.get<LecturerCourseTestListItem[]>(
      `/lecturer-courses/me/${courseId}/tests`,
    );
    return response.data;
  },

  async getTestDetail(courseId: number, testId: number): Promise<LecturerCourseTestDetail> {
    const response = await apiClient.get<LecturerCourseTestDetail>(
      `/lecturer-courses/me/${courseId}/tests/${testId}`,
    );
    return response.data;
  },

  async createTest(
    courseId: number,
    request: CreateLecturerCourseTestRequest,
  ): Promise<LecturerCourseTestDetail> {
    const response = await apiClient.post<LecturerCourseTestDetail>(
      `/lecturer-courses/me/${courseId}/tests`,
      request,
    );
    return response.data;
  },

  async updateTest(
    courseId: number,
    testId: number,
    request: UpdateLecturerCourseTestRequest,
  ): Promise<LecturerCourseTestDetail> {
    const response = await apiClient.put<LecturerCourseTestDetail>(
      `/lecturer-courses/me/${courseId}/tests/${testId}`,
      request,
    );
    return response.data;
  },

  async deleteTest(courseId: number, testId: number): Promise<void> {
    await apiClient.delete(`/lecturer-courses/me/${courseId}/tests/${testId}`);
  },

  async uploadTestAttachment(
    courseId: number,
    testId: number,
    file: File,
  ): Promise<LecturerCourseTestDetail> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post<LecturerCourseTestDetail>(
      `/lecturer-courses/me/${courseId}/tests/${testId}/attachment`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  },
};
