import { apiClient } from "@/api/axios";
import type {
  StudentBillingOverview,
  DiscountRequest,
  SubmitDiscountRequest,
} from "@/features/student-payments/types";

function downloadBlob(blob: Blob, disposition: unknown) {
  const match = typeof disposition === "string" ? /filename="?([^";]+)"?/i.exec(disposition) : null;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = match?.[1] ?? "faktura.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const studentPaymentsApi = {
  async getOverview(): Promise<StudentBillingOverview> {
    const response = await apiClient.get<StudentBillingOverview>("/student-billing/me");
    return response.data;
  },

  async checkout(chargeId: number): Promise<{ sessionUrl: string }> {
    const response = await apiClient.post<{ sessionUrl: string }>(
      `/student-billing/charges/${chargeId}/checkout`
    );
    return response.data;
  },

  async submitDiscount(request: SubmitDiscountRequest): Promise<DiscountRequest> {
    return (await apiClient.post<DiscountRequest>("/student-billing/discount-requests", request)).data;
  },

  async uploadDiscountAttachment(requestId: number, file: File): Promise<void> {
    const data = new FormData();
    data.append("file", file);
    await apiClient.post(`/student-billing/discount-requests/${requestId}/attachment`, data);
  },

  async downloadInvoice(invoiceId: number): Promise<void> {
    const response = await apiClient.get<Blob>(`/student-billing/invoices/${invoiceId}`, {
      responseType: "blob",
    });
    downloadBlob(response.data, response.headers["content-disposition"]);
  },
};
