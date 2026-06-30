import { apiClient } from "@/api/axios";
import type {
  CreateStudentRequest,
  Student,
  StudentListItem,
  StudentPickerItem,
  UpdateStudentRequest,
} from "@/features/students/types/student";

export const studentApi = {
  async getStudentList(): Promise<StudentListItem[]> {
    const response = await apiClient.get<StudentListItem[]>("/students");
    return response.data;
  },

  async getStudentPickerItems(): Promise<StudentPickerItem[]> {
    const response = await apiClient.get<StudentPickerItem[]>("/students/picker");
    return response.data;
  },

  async getStudentFormById(studentId: number): Promise<Student> {
    const response = await apiClient.get<Student>(`/students/${studentId}`);
    return response.data;
  },

  async createStudent(request: CreateStudentRequest): Promise<Student> {
    const response = await apiClient.post<Student>("/students", request);
    return response.data;
  },

  async updateStudent(request: UpdateStudentRequest): Promise<Student> {
    const response = await apiClient.put<Student>(`/students/${request.id}`, request);
    return response.data;
  },

  async deleteStudent(studentId: number): Promise<void> {
    await apiClient.delete(`/students/${studentId}`);
  },
};
