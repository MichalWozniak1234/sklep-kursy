import type { Payment, PaymentListItem } from "@/features/payments/types/payment";
import { apiClient } from "@/api/axios";

function getFileNameFromContentDisposition(value: unknown, fallback: string): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const utfMatch = /filename\*=UTF-8''([^;]+)/i.exec(value);
  if (utfMatch?.[1]) {
    return decodeURIComponent(utfMatch[1]);
  }

  const match = /filename="?([^";]+)"?/i.exec(value);
  return match?.[1] ?? fallback;
}

function triggerBlobDownload(blob: Blob, fileName: string) {
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
}

export const paymentApi = {
  async getPaymentList(): Promise<PaymentListItem[]> {
    const response = await apiClient.get<PaymentListItem[]>("/payments");
    return response.data;
  },

  async getPaymentFormById(paymentId: number): Promise<Payment> {
    const response = await apiClient.get<Payment>(`/payments/${paymentId}`);
    return response.data;
  },

  async downloadInvoice(paymentId: number): Promise<void> {
    const response = await apiClient.get<Blob>(`/payments/${paymentId}/invoice`, {
      responseType: "blob",
    });
    triggerBlobDownload(
      response.data,
      getFileNameFromContentDisposition(response.headers["content-disposition"], "faktura.pdf")
    );
  },

  async issueInvoice(paymentId: number): Promise<Payment> {
    const response = await apiClient.post<Payment>(`/payments/${paymentId}/invoice`);
    return response.data;
  },
};
