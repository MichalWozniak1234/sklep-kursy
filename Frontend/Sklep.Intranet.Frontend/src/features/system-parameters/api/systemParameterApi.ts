import { apiClient } from "@/api/axios";
import type {
  SystemParameter,
  UpdateSystemParameterRequest,
} from "@/features/system-parameters/types/systemParameter";

export const systemParameterApi = {
  async getAllSystemParameters(): Promise<SystemParameter[]> {
    const response = await apiClient.get<SystemParameter[]>("/systemparameters");
    return response.data;
  },

  async getSystemParameterByKey(key: string): Promise<SystemParameter> {
    const response = await apiClient.get<SystemParameter>(`/systemparameters/${key}`);
    return response.data;
  },

  async updateSystemParameter(request: UpdateSystemParameterRequest): Promise<void> {
    await apiClient.put(`/systemparameters/${request.id}`, request);
  },
};
