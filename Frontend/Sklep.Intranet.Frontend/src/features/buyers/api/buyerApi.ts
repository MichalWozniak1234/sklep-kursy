import type { Buyer, CreateBuyerRequest, UpdateBuyerRequest } from "@/features/buyers/types/buyer";
import { apiClient } from "@/api/axios";

export interface BuyerAccountPickerItem {
  id: string;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
}

export const buyerApi = {
  async getAllBuyers(): Promise<Buyer[]> {
    const response = await apiClient.get<Buyer[]>("/buyers");
    return response.data;
  },

  async getAvailableAccounts(): Promise<BuyerAccountPickerItem[]> {
    const response = await apiClient.get<BuyerAccountPickerItem[]>("/buyers/accounts/available");
    return response.data;
  },

  async getBuyerById(buyerId: number): Promise<Buyer> {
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
