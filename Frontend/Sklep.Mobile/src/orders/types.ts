export type CheckoutRequest = {
  courseIds: number[];
  paymentReturnUrl?: string;
};

export type CheckoutOrder = {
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
};

export const ORDER_STATUS_PAID = 2;
export const PAYMENT_STATUS_PENDING = 0;
export const PAYMENT_STATUS_SUCCEEDED = 1;

/** Statuses the payment provider returns in the deep link when the transaction did not go through. */
export const FAILED_PAYMENT_STATUSES = ['failed', 'cancelled', 'cancel'];
