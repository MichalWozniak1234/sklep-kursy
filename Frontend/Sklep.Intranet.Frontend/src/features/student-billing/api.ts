import { apiClient } from "@/api/axios";
import type {
  BillingAgreement,
  DiscountRequestAdmin,
  StudentBilling,
  TuitionRate,
} from "@/features/student-billing/types";

export const studentBillingAdminApi = {
  async getRates(studyPlanId: number) {
    return (await apiClient.get<TuitionRate[]>(`/student-billing/study-plans/${studyPlanId}/rates`)).data;
  },
  async addRate(studyPlanId: number, request: Omit<TuitionRate, "id" | "studyPlanId" | "validTo">) {
    return (await apiClient.post<TuitionRate>(`/student-billing/study-plans/${studyPlanId}/rates`, request)).data;
  },
  async getAgreement(studentId: number) {
    return (await apiClient.get<BillingAgreement>(`/student-billing/students/${studentId}/agreement`)).data;
  },
  async saveAgreement(studentId: number, request: Record<string, unknown>) {
    return (await apiClient.put<BillingAgreement>(`/student-billing/students/${studentId}/agreement`, request)).data;
  },
  async getStudentBilling(studentId: number) {
    return (await apiClient.get<StudentBilling>(`/student-billing/students/${studentId}`)).data;
  },
  async generateCurrent(studentId: number) {
    await apiClient.post(`/student-billing/students/${studentId}/generate-current`);
  },
  async cancelCharge(chargeId: number) {
    await apiClient.post(`/student-billing/charges/${chargeId}/cancel`);
  },
  async getDiscounts(status?: number) {
    return (await apiClient.get<DiscountRequestAdmin[]>("/student-billing/discount-requests", {
      params: status === undefined ? undefined : { status },
    })).data;
  },
  async decideDiscount(id: number, request: Record<string, unknown>) {
    await apiClient.post(`/student-billing/discount-requests/${id}/decision`, request);
  },
  async downloadDiscountAttachment(id: number) {
    const response = await apiClient.get<Blob>(`/student-billing/discount-requests/${id}/attachment`, { responseType: "blob" });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = "zalacznik-wniosku";
    link.click();
    URL.revokeObjectURL(url);
  },
};
