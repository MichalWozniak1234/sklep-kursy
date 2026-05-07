import type { CoursePickerItem } from "@/features/courses/types/course";
import type {
  CreateOrderRequest,
  Order,
  OrderListItem,
  UpdateOrderRequest,
} from "@/features/orders/types/order";
import type { UpdateOrderStatusRequest } from "@/features/orders/types/orderStatus";
import { apiClient } from "@/api/axios";

export const orderApi = {
  async getOrderList(): Promise<OrderListItem[]> {
    const response = await apiClient.get<OrderListItem[]>("/orders");
    return response.data;
  },

  async getOrderFormById(orderId: number): Promise<Order> {
    const response = await apiClient.get<Order>(`/orders/${orderId}`);
    return response.data;
  },

  async getCoursePickerItemsForOrder(
    buyerProfileId: number,
    excludedOrderId?: number
  ): Promise<CoursePickerItem[]> {
    const response = await apiClient.get<CoursePickerItem[]>("/orders/course-picker-items", {
      params: {
        buyerProfileId,
        excludedOrderId,
      },
    });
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
