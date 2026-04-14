import axios from "axios";
import type { Payment } from "../types/payment";

const apiClient = axios.create({
  baseURL: "https://localhost:7279/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const paymentApi = {
  async getAllPayments(): Promise<Payment[]> {
    const response = await apiClient.get<Payment[]>("/payments");
    return response.data;
  },

  async getPaymentById(paymentId: number): Promise<Payment> {
    const response = await apiClient.get<Payment>(`/payments/${paymentId}`);
    return response.data;
  },
};
