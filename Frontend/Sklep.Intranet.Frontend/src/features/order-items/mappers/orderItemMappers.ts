import type { OrderItem } from "@/features/order-items/types/orderItem";
import type { OrderItemDetailsFormState } from "@/features/order-items/types/orderItemForm";

export function toOrderItemDetailsFormState(
  orderItem: OrderItem
): OrderItemDetailsFormState {
  return {
    id: orderItem.id,
  };
}
