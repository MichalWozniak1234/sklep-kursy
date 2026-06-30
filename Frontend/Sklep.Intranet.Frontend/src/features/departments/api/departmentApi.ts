import { apiClient } from "@/api/axios";
import type {
  CreateDepartmentRequest,
  Department,
  UpdateDepartmentRequest,
} from "@/features/departments/types/department";

export const departmentApi = {
  async getAllDepartments(): Promise<Department[]> {
    const response = await apiClient.get<Department[]>("/departments");
    return response.data;
  },

  async createDepartment(request: CreateDepartmentRequest): Promise<Department> {
    const response = await apiClient.post<Department>("/departments", request);
    return response.data;
  },

  async updateDepartment(request: UpdateDepartmentRequest): Promise<Department> {
    const response = await apiClient.put<Department>(`/departments/${request.id}`, request);
    return response.data;
  },

  async deleteDepartment(id: number): Promise<void> {
    await apiClient.delete(`/departments/${id}`);
  },
};
