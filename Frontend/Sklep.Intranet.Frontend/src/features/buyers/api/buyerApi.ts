import type {
  Buyer,
  BuyerListItem,
  BuyerPickerItem,
  CreateBuyerRequest,
  UpdateBuyerRequest,
} from "@/features/buyers/types/buyer";
import type { BuyerSortDirection, BuyerSortKey } from "@/features/buyers/types/buyerForm";
import { apiClient } from "@/api/axios";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface BuyerAccountPickerItem {
  id: string;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
}

export interface BuyerListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  city?: string;
  sortKey?: BuyerSortKey;
  sortDirection?: BuyerSortDirection;
}

export interface BuyerPickerListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface BuyerAccountListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
}

export const buyerApi = {
  async getBuyerList(query: BuyerListQuery = {}): Promise<PagedResult<BuyerListItem>> {
    const response = await apiClient.get<PagedResult<BuyerListItem>>("/buyers", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        status: query.status || undefined,
        city: query.city || undefined,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
    return response.data;
  },

  async getBuyerPickerItems(
    query: BuyerPickerListQuery = {}
  ): Promise<PagedResult<BuyerPickerItem>> {
    const response = await apiClient.get<PagedResult<BuyerPickerItem>>("/buyers/picker", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
      },
    });
    return response.data;
  },

  async getAvailableAccounts(
    query: BuyerAccountListQuery = {}
  ): Promise<PagedResult<BuyerAccountPickerItem>> {
    const response = await apiClient.get<PagedResult<BuyerAccountPickerItem>>(
      "/buyers/accounts/available",
      {
        params: {
          page: query.page ?? 1,
          pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
          search: query.search || undefined,
        },
      }
    );
    return response.data;
  },

  async getBuyerFormById(buyerId: number): Promise<Buyer> {
    const response = await apiClient.get<Buyer>(`/buyers/${buyerId}`);
    return response.data;
  },

  async createBuyer(request: CreateBuyerRequest): Promise<Buyer> {
    const response = await apiClient.post<Buyer>("/buyers", request);
    return response.data;
  },

  async updateBuyer(request: UpdateBuyerRequest): Promise<Buyer> {
    const response = await apiClient.put<Buyer>(`/buyers/${request.id}`, request);
    return response.data;
  },

  async deleteBuyer(buyerId: number): Promise<void> {
    await apiClient.delete(`/buyers/${buyerId}`);
  },
};
