import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "@/features/categories/types/category";
import { apiClient } from "@/api/axios";

export const categoryApi = {
  async getAllCategories(): Promise<Category[]> {
    const response = await apiClient.get<Category[]>("/categories");
    return response.data;
  },

  async getCategoryById(categoryId: number): Promise<Category> {
    const response = await apiClient.get<Category>(`/categories/${categoryId}`);
    return response.data;
  },

  async createCategory(request: CreateCategoryRequest): Promise<void> {
    await apiClient.post("/categories", request);
  },

  async updateCategory(request: UpdateCategoryRequest): Promise<void> {
    await apiClient.put(`/categories/${request.id}`, request);
  },

  async deleteCategory(categoryId: number): Promise<void> {
    await apiClient.delete(`/categories/${categoryId}`);
  },
};