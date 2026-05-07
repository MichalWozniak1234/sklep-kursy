import type { Payment, PaymentListItem } from "@/features/payments/types/payment";
import { apiClient } from "@/api/axios";

export const paymentApi = {
  async getPaymentList(): Promise<PaymentListItem[]> {
    const response = await apiClient.get<PaymentListItem[]>("/payments");
    return response.data;
  },

  async getPaymentFormById(paymentId: number): Promise<Payment> {
    const response = await apiClient.get<Payment>(`/payments/${paymentId}`);
    return response.data;
  },
};
