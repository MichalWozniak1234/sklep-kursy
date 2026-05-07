import { apiClient } from "@/api/axios";
import type {
  DeliveryMode,
  CreateDeliveryModeRequest,
  UpdateDeliveryModeRequest,
} from "@/features/delivery-modes/types/deliveryMode";

export const deliveryModeApi = {
  async getAllDeliveryModes(): Promise<DeliveryMode[]> {
    const response = await apiClient.get<DeliveryMode[]>("/deliverymodes");
    return response.data;
  },

  async createDeliveryMode(request: CreateDeliveryModeRequest): Promise<DeliveryMode> {
    const response = await apiClient.post<DeliveryMode>("/deliverymodes", request);
    return response.data;
  },

  async updateDeliveryMode(request: UpdateDeliveryModeRequest): Promise<DeliveryMode> {
    const response = await apiClient.put<DeliveryMode>(
      `/deliverymodes/${request.id}`,
      request
    );
    return response.data;
  },

  async deleteDeliveryMode(id: number): Promise<void> {
    await apiClient.delete(`/deliverymodes/${id}`);
  },
};
