import { apiClient } from "@/api/axios";
import type { Category } from "../types/category";

export const categoryApi = {
  async getCategoryList(): Promise<Category[]> {
    const response = await apiClient.get<Category[]>("/categories");
    return response.data;
  },
};
