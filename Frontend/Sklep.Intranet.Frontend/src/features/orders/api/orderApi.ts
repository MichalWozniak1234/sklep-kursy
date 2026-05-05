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

  async createOrder(request: CreateOrderRequest): Promise<Order> {
    const response = await apiClient.post<Order>("/orders", request);
    return response.data;
  },

  async updateOrder(request: UpdateOrderRequest): Promise<Order> {
    const response = await apiClient.put<Order>(`/orders/${request.id}`, request);
    return response.data;
  },

  async updateOrderStatus(request: UpdateOrderStatusRequest): Promise<Order> {
    const response = await apiClient.patch<Order>(`/orders/${request.id}/status`, request);
    return response.data;
  },

  async deleteOrder(orderId: number): Promise<void> {
    await apiClient.delete(`/orders/${orderId}`);
  },
};
