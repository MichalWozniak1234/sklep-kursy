import type { CoursePickerItem } from "@/features/courses/types/course";
import type {
  CreateOrderRequest,
  Order,
  OrderListItem,
  UpdateOrderRequest,
} from "@/features/orders/types/order";
import type { OrderSortDirection, OrderSortKey } from "@/features/orders/types/orderForm";
import type { UpdateOrderStatusRequest } from "@/features/orders/types/orderStatus";
import { apiClient } from "@/api/axios";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface OrderListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: number;
  buyerProfileId?: number;
  sortKey?: OrderSortKey;
  sortDirection?: OrderSortDirection;
}

export const orderApi = {
  async getOrderList(query: OrderListQuery = {}): Promise<PagedResult<OrderListItem>> {
    const response = await apiClient.get<PagedResult<OrderListItem>>("/orders", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        status: query.status,
        buyerProfileId: query.buyerProfileId,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
    return response.data;
  },

  async getOrderFormById(orderId: number): Promise<Order> {
    const response = await apiClient.get<Order>(`/orders/${orderId}`);
    return response.data;
  },

  async getCoursePickerItemsForOrder(
    buyerProfileId: number,
    query: {
      page?: number;
      pageSize?: number;
      search?: string;
      excludedOrderId?: number;
      excludedCourseIds?: number[];
    } = {}
  ): Promise<PagedResult<CoursePickerItem>> {
    const params = new URLSearchParams({
      buyerProfileId: String(buyerProfileId),
      page: String(query.page ?? 1),
      pageSize: String(query.pageSize ?? DEFAULT_PAGE_SIZE),
    });

    if (query.search) {
      params.set("search", query.search);
    }

    if (query.excludedOrderId) {
      params.set("excludedOrderId", String(query.excludedOrderId));
    }

    for (const courseId of query.excludedCourseIds ?? []) {
      if (courseId > 0) {
        params.append("excludedCourseIds", String(courseId));
      }
    }

    const response = await apiClient.get<PagedResult<CoursePickerItem>>("/orders/course-picker-items", {
      params,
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
