export interface Payment {
  id: number;
  orderId: number | null;
  studentChargeId: number | null;
  studentProfileId: number | null;
  orderNumber: string;
  sourceType: string;
  billingPeriod: string;
  buyerProfileId: number;
  buyerFullName: string;
  buyerEmail: string;
  provider: string;
  providerPaymentId: string;
  transactionReference: string;
  amount: number;
  currency: string;
  status: number;
  statusLabel: string;
  paidAt: string | null;
  invoiceId: number | null;
  invoiceNumber: string;
  ksefStatus: number;
  ksefStatusLabel: string;
  createDatetimeAt: string;
}

export interface PaymentListItem {
  id: number;
  orderId: number | null;
  studentChargeId: number | null;
  studentProfileId: number | null;
  orderNumber: string;
  sourceType: string;
  billingPeriod: string;
  buyerProfileId: number;
  buyerFullName: string;
  buyerEmail: string;
  provider: string;
  amount: number;
  currency: string;
  status: number;
  statusLabel: string;
  paidAt: string | null;
  invoiceId: number | null;
  invoiceNumber: string;
}
