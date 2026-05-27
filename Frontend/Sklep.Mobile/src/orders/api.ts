import { apiRequest } from '@/api';
import type { CheckoutOrder, CheckoutRequest } from '@/orders/types';

export function checkout(request: CheckoutRequest, token: string) {
  return apiRequest<CheckoutOrder>('/orders/checkout', {
    method: 'POST',
    body: request,
    token,
  });
}
