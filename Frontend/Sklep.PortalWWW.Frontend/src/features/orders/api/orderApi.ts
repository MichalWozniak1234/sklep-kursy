import { apiClient } from "@/api/axios";
import type { CheckoutOrder, CheckoutRequest } from "@/features/orders/types/order";

export const orderApi = {
  async checkout(request: CheckoutRequest): Promise<CheckoutOrder> {
    const response = await apiClient.post<CheckoutOrder>("/orders/checkout", request);
    return response.data;
  },
};
