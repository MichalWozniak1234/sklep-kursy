import type {
  Buyer,
  BuyerListItem,
  BuyerPickerItem,
  CreateBuyerRequest,
  UpdateBuyerRequest,
} from "@/features/buyers/types/buyer";
import { apiClient } from "@/api/axios";

export interface BuyerAccountPickerItem {
  id: string;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
}

export const buyerApi = {
  async getBuyerList(): Promise<BuyerListItem[]> {
    const response = await apiClient.get<BuyerListItem[]>("/buyers");
    return response.data;
  },

  async getBuyerPickerItems(): Promise<BuyerPickerItem[]> {
    const response = await apiClient.get<BuyerPickerItem[]>("/buyers/picker");
    return response.data;
  },

  async getAvailableAccounts(): Promise<BuyerAccountPickerItem[]> {
    const response = await apiClient.get<BuyerAccountPickerItem[]>("/buyers/accounts/available");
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
