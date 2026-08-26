export interface CheckoutRequest {
  courseIds: number[];
  paymentReturnUrl?: string;
}

export interface CheckoutOrder {
  id: number;
  orderNumber: string;
  status: number;
  statusLabel: string;
  totalAmount: number;
  currency: string;
  paymentProvider: string;
  paymentSessionId: string;
  paymentRedirectUrl: string | null;
  paymentStatus: number;
  paymentStatusLabel: string;
  paymentReturnUrl: string;
  paymentWebhookPath: string;
}

export const ORDER_STATUS_PAID = 2;
export const PAYMENT_STATUS_PENDING = 0;
export const PAYMENT_STATUS_SUCCEEDED = 1;
