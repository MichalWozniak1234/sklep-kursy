import type { Payment } from "@/features/payments/types/payment";
import { apiClient } from "@/api/axios";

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
