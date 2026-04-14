import type { Payment } from "@/features/payments/types/payment";
import type { PaymentDetailsFormState } from "@/features/payments/types/paymentForm";

export function toPaymentDetailsFormState(payment: Payment): PaymentDetailsFormState {
  return {
    id: payment.id,
  };
}
