export interface CheckoutRequest {
  courseIds: number[];
}

export interface CheckoutOrder {
  id: number;
  orderNumber: string;
  status: number;
  statusLabel: string;
  totalAmount: number;
  currency: string;
}

export const ORDER_STATUS_PAID = 2;
