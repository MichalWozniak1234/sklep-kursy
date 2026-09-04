import type { CreateOrderItemRequest, OrderItem, UpdateOrderItemRequest } from "@/features/order-items/types/orderItem";
import type {
  OrderItemSortDirection,
  OrderItemSortKey,
} from "@/features/order-items/types/orderItemForm";
import { apiClient } from "@/api/axios";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface OrderItemListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  courseId?: number;
  sortKey?: OrderItemSortKey;
  sortDirection?: OrderItemSortDirection;
}

export const orderItemApi = {
  async getAllOrderItems(query: OrderItemListQuery = {}): Promise<PagedResult<OrderItem>> {
    const response = await apiClient.get<PagedResult<OrderItem>>("/orderitems", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        courseId: query.courseId,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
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
