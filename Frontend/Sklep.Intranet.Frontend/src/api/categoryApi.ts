import axios from "axios";
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "../types/category";

const apiClient = axios.create({
  baseURL: "https://localhost:7279/api",
  headers: {
    "Content-Type": "application/json",
  },
});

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