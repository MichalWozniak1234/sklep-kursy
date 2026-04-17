import axios from "axios";
import type { CourseEdition } from "@/features/course-editions/types/courseEdition";
import type {
  CreateOrderRequest,
  Order,
  OrderItemRequest,
  UpdateOrderRequest,
} from "@/features/orders/types/order";
import type { UpdateOrderStatusRequest } from "@/features/orders/types/orderStatus";
import type { OrderFormState } from "@/features/orders/types/orderForm";
import { createValidationResult } from "@/utils/validation";

export function toOrderFormState(order: Order): OrderFormState {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    buyerProfileId: order.buyerProfileId.toString(),
    status: order.status.toString(),
    currency: order.currency,
    discountAmount: order.discountAmount.toString(),
    orderedAt: order.orderedAt.slice(0, 16),
    paidAt: order.paidAt ? order.paidAt.slice(0, 16) : "",
    items: order.items.map((item) => ({
      courseEditionId: item.courseEditionId.toString(),
      quantity: item.quantity.toString(),
    })),
  };
}

function toOrderItemRequests(formState: OrderFormState): OrderItemRequest[] {
  return formState.items.map((item) => ({
    courseEditionId: Number(item.courseEditionId),
    quantity: Number(item.quantity),
  }));
}

export function getOrderValidationResult(formState: OrderFormState) {
  const parsedBuyerProfileId = Number(formState.buyerProfileId);
  const parsedDiscountAmount = Number(formState.discountAmount);
  const parsedStatus = Number(formState.status);
  const parsedItems = toOrderItemRequests(formState);
  const buyerInvalid = Number.isNaN(parsedBuyerProfileId) || parsedBuyerProfileId <= 0;
  const discountInvalid = Number.isNaN(parsedDiscountAmount) || parsedDiscountAmount < 0;
  const statusInvalid = Number.isNaN(parsedStatus);
  const currencyMissing = !formState.currency.trim();
  const orderedAtMissing = !formState.orderedAt;
  const itemsInvalid =
    parsedItems.length === 0 ||
    parsedItems.some(
      (item) =>
        Number.isNaN(item.courseEditionId) ||
        item.courseEditionId <= 0 ||
        Number.isNaN(item.quantity) ||
        item.quantity <= 0
    );

  return createValidationResult(
    [
      ["buyerProfileId", buyerInvalid ? "Wybierz kupującego." : null],
      ["status", statusInvalid ? "Wybierz status zamówienia." : null],
      ["currency", currencyMissing ? "Uzupełnij walutę." : null],
      ["discountAmount", discountInvalid ? "Podaj poprawny rabat." : null],
      ["orderedAt", orderedAtMissing ? "Uzupełnij datę zamówienia." : null],
      ["items", itemsInvalid ? "Uzupełnij poprawnie pozycje zamówienia." : null],
    ],
    [
      ...(buyerInvalid ? ["Kupujący"] : []),
      ...(statusInvalid ? ["Status"] : []),
      ...(currencyMissing ? ["Waluta"] : []),
      ...(discountInvalid ? ["Rabat"] : []),
      ...(orderedAtMissing ? ["Data zamówienia"] : []),
      ...(itemsInvalid ? ["Pozycje zamówienia"] : []),
    ]
  );
}

export function getOrderValidationError(formState: OrderFormState) {
  return getOrderValidationResult(formState).message;
}

export function toCreateOrderRequest(formState: OrderFormState): CreateOrderRequest {
  return {
    buyerProfileId: Number(formState.buyerProfileId),
    status: Number(formState.status),
    currency: formState.currency.trim().toUpperCase(),
    discountAmount: Number(formState.discountAmount),
    orderedAt: new Date(formState.orderedAt).toISOString(),
    paidAt: formState.paidAt ? new Date(formState.paidAt).toISOString() : null,
    items: toOrderItemRequests(formState),
  };
}

export function toUpdateOrderRequest(formState: OrderFormState): UpdateOrderRequest {
  return {
    id: formState.id!,
    ...toCreateOrderRequest(formState),
  };
}

export function toUpdateOrderStatusRequest(
  formState: OrderFormState
): UpdateOrderStatusRequest {
  return {
    id: formState.id!,
    status: Number(formState.status),
    paidAt: formState.paidAt ? new Date(formState.paidAt).toISOString() : null,
  };
}

export function getOrdersApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function findCourseEditionById(
  courseEditions: CourseEdition[],
  courseEditionId: string
) {
  return courseEditions.find(
    (courseEdition) => courseEdition.id === Number(courseEditionId)
  ) ?? null;
}
