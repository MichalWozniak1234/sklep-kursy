import { apiClient } from "@/api/axios";
import type { CreateMyBuyerProfileRequest } from "@/features/buyer-profile/types/buyerProfile";

export interface BuyerProfileResponse {
  id: number;
  userId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  contactEmail: string;
  contactPhoneNumber: string;
}

export const buyerProfileApi = {
  async createMyProfile(request: CreateMyBuyerProfileRequest): Promise<BuyerProfileResponse> {
    const response = await apiClient.post<BuyerProfileResponse>("/buyer-profile/me", request);
    return response.data;
  },
};
