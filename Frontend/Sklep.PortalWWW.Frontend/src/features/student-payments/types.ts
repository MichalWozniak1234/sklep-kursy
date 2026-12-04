export interface StudentCharge {
  id: number;
  agreementId: number;
  billingYear: number;
  billingMonth: number;
  billingPeriod: string;
  installmentNumber: number;
  dueDate: string;
  baseAmount: number;
  discountType: number | null;
  discountValue: number;
  finalAmount: number;
  currency: string;
  status: number;
  statusLabel: string;
  paidAt: string | null;
  invoiceId: number | null;
  invoiceNumber: string;
}

export interface StudentPayment {
  id: number;
  studentChargeId: number;
  billingPeriod: string;
  amount: number;
  currency: string;
  provider: string;
  status: number;
  paidAt: string | null;
}

export interface StudentInvoice {
  id: number;
  studentChargeId: number | null;
  orderId: number | null;
  invoiceNumber: string;
  issuedAt: string;
  grossAmount: number;
  currency: string;
  sourceType: string;
}

export interface DiscountRequest {
  id: number;
  agreementId: number;
  category: number;
  justification: string;
  requestedType: number;
  requestedValue: number;
  requestedValidFrom: string;
  requestedValidTo: string | null;
  status: number;
  statusLabel: string;
  approvedType: number | null;
  approvedValue: number | null;
  decisionComment: string;
  hasAttachment: boolean;
}

export interface StudentBillingOverview {
  agreementId: number | null;
  amountDue: number;
  overdueAmount: number;
  totalPaid: number;
  nextCharge: StudentCharge | null;
  charges: StudentCharge[];
  payments: StudentPayment[];
  invoices: StudentInvoice[];
  discountRequests: DiscountRequest[];
}

export interface SubmitDiscountRequest {
  agreementId: number;
  category: number;
  justification: string;
  requestedType: number;
  requestedValue: number;
  requestedValidFrom: string;
  requestedValidTo: string | null;
}
