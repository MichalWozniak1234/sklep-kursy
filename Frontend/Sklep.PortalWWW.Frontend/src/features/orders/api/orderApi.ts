import { apiClient } from "@/api/axios";
import type { CheckoutOrder, CheckoutRequest } from "@/features/orders/types/order";

export interface MyOrderConfirmationItem {
  courseTitle: string;
  courseCode: string;
  quantity: number;
  lineTotal: number;
}

export interface MyOrderConfirmation {
  id: number;
  orderNumber: string;
  status: number;
  statusLabel: string;
  totalAmount: number;
  currency: string;
  invoiceNumber: string;
  canDownloadInvoice: boolean;
  items: MyOrderConfirmationItem[];
}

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

export const orderApi = {
  async checkout(request: CheckoutRequest): Promise<CheckoutOrder> {
    const response = await apiClient.post<CheckoutOrder>("/orders/checkout", request);
    return response.data;
  },

  async getMyOrder(orderNumber: string): Promise<MyOrderConfirmation> {
    const response = await apiClient.get<MyOrderConfirmation>(`/orders/${encodeURIComponent(orderNumber)}`);
    return response.data;
  },

  async downloadInvoice(orderNumber: string): Promise<void> {
    const response = await apiClient.get<Blob>(`/orders/${encodeURIComponent(orderNumber)}/invoice`, {
      responseType: "blob",
    });
    triggerBlobDownload(
      response.data,
      getFileNameFromContentDisposition(response.headers["content-disposition"], "faktura.pdf")
    );
  },
};
