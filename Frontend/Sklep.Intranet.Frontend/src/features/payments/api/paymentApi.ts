import type { Payment, PaymentListItem } from "@/features/payments/types/payment";
import type { PaymentSortDirection, PaymentSortKey } from "@/features/payments/types/paymentForm";
import { apiClient } from "@/api/axios";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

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

export interface PaymentListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: number;
  buyerProfileId?: number;
  paidFrom?: string;
  paidTo?: string;
  sortKey?: PaymentSortKey;
  sortDirection?: PaymentSortDirection;
}

export interface PaymentListPage extends PagedResult<PaymentListItem> {
  succeededAmount: number;
}

function toPaymentListParams(query: PaymentListQuery) {
  return {
    page: query.page ?? 1,
    pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
    search: query.search || undefined,
    status: query.status,
    buyerProfileId: query.buyerProfileId,
    paidFrom: query.paidFrom || undefined,
    paidTo: query.paidTo || undefined,
    sortKey: query.sortKey,
    sortDirection: query.sortDirection,
  };
}

export const paymentApi = {
  async getPaymentList(query: PaymentListQuery = {}): Promise<PaymentListPage> {
    const response = await apiClient.get<PaymentListPage>("/payments", {
      params: toPaymentListParams(query),
    });
    return response.data;
  },

  async exportPaymentList(query: PaymentListQuery = {}): Promise<PaymentListItem[]> {
    const response = await apiClient.get<PaymentListItem[]>("/payments/export", {
      params: toPaymentListParams(query),
    });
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
