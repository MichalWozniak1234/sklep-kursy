export interface Payment {
  id: number;
  orderId: number;
  orderNumber: string;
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
  createDatetimeAt: string;
}

export interface PaymentListItem {
  id: number;
  orderId: number;
  orderNumber: string;
  buyerProfileId: number;
  buyerFullName: string;
  buyerEmail: string;
  provider: string;
  amount: number;
  currency: string;
  status: number;
  statusLabel: string;
}
