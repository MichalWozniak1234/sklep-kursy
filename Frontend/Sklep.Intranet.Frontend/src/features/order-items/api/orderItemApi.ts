import type { CreateOrderItemRequest, OrderItem, UpdateOrderItemRequest } from "@/features/order-items/types/orderItem";
import { apiClient } from "@/api/axios";

export const orderItemApi = {
  async getAllOrderItems(): Promise<OrderItem[]> {
    const response = await apiClient.get<OrderItem[]>("/orderitems");
    return response.data;
  },

  async getOrderItemById(orderItemId: number): Promise<OrderItem> {
    const response = await apiClient.get<OrderItem>(`/orderitems/${orderItemId}`);
    return response.data;
  },

  async createOrderItem(request: CreateOrderItemRequest): Promise<void> {
    await apiClient.post("/orderitems", request);
  },

  async updateOrderItem(request: UpdateOrderItemRequest): Promise<void> {
    await apiClient.put(`/orderitems/${request.id}`, request);
  },

  async deleteOrderItem(orderItemId: number): Promise<void> {
    await apiClient.delete(`/orderitems/${orderItemId}`);
  },
};
