import axios from "axios";
import type { Buyer, CreateBuyerRequest, UpdateBuyerRequest } from "../types/buyer";

const apiClient = axios.create({
  baseURL: "https://localhost:7279/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const buyerApi = {
  async getAllBuyers(): Promise<Buyer[]> {
    const response = await apiClient.get<Buyer[]>("/buyers");
    return response.data;
  },

  async getBuyerById(buyerId: number): Promise<Buyer> {
    const response = await apiClient.get<Buyer>(`/buyers/${buyerId}`);
    return response.data;
  },

  async createBuyer(request: CreateBuyerRequest): Promise<void> {
    await apiClient.post("/buyers", request);
  },

  async updateBuyer(request: UpdateBuyerRequest): Promise<void> {
    await apiClient.put(`/buyers/${request.id}`, request);
  },

  async deleteBuyer(buyerId: number): Promise<void> {
    await apiClient.delete(`/buyers/${buyerId}`);
  },
};
