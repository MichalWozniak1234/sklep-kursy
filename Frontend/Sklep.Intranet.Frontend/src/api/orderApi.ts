import axios from "axios";
import type { CreateOrderRequest, Order, UpdateOrderRequest } from "../types/order";
import type { UpdateOrderStatusRequest } from "../types/orderStatus";

const apiClient = axios.create({
  baseURL: "https://localhost:7279/api",
  headers: {
    "Content-Type": "application/json",
  },
});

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
