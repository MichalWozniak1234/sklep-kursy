import type { CreateOrderRequest, Order, UpdateOrderRequest } from "@/features/orders/types/order";
import type { UpdateOrderStatusRequest } from "@/features/orders/types/orderStatus";
import { apiClient } from "@/api/axios";

export const orderApi = {
  async getAllOrders(): Promise<Order[]> {
    const response = await apiClient.get<Order[]>("/orders");
    return response.data;
  },

  async getOrderById(orderId: number): Promise<Order> {
    const response = await apiClient.get<Order>(`/orders/${orderId}`);
    return response.data;
  },

  async createOrder(request: CreateOrderRequest): Promise<void> {
    await apiClient.post("/orders", request);
  },

  async updateOrder(request: UpdateOrderRequest): Promise<void> {
    await apiClient.put(`/orders/${request.id}`, request);
  },

  async updateOrderStatus(request: UpdateOrderStatusRequest): Promise<void> {
    await apiClient.patch(`/orders/${request.id}/status`, request);
  },

  async deleteOrder(orderId: number): Promise<void> {
    await apiClient.delete(`/orders/${orderId}`);
  },
};
