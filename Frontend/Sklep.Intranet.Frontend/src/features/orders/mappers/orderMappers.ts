import axios from "axios";
import type { CoursePickerItem } from "@/features/courses/types/course";
import type {
  CreateOrderRequest,
  Order,
  OrderListItem,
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
      courseId: item.courseId.toString(),
      enrollmentCount: item.enrollmentCount,
      sourceOrderItemId: item.id,
    })),
  };
}

export function toOrderListItem(order: Order): OrderListItem {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    buyerProfileId: order.buyerProfileId,
    buyerFullName: order.buyerFullName,
    buyerEmail: order.buyerEmail,
    status: order.status,
    statusLabel: order.statusLabel,
    currency: order.currency,
    totalAmount: order.totalAmount,
    orderedAt: order.orderedAt,
    itemCount: order.items.length,
  };
}

function toOrderItemRequests(formState: OrderFormState): OrderItemRequest[] {
  return formState.items.map((item) => ({
    courseId: Number(item.courseId),
    quantity: 1,
  }));
}

export function getOrderValidationResult(formState: OrderFormState) {
  const parsedBuyerProfileId = Number(formState.buyerProfileId);
  const parsedDiscountAmount = Number(formState.discountAmount);
  const parsedStatus = Number(formState.status);
  const parsedItems = toOrderItemRequests(formState);
  const uniqueCourseIds = new Set(
    parsedItems
      .filter((item) => !Number.isNaN(item.courseId) && item.courseId > 0)
      .map((item) => item.courseId)
  );
  const buyerInvalid = Number.isNaN(parsedBuyerProfileId) || parsedBuyerProfileId <= 0;
  const discountInvalid = Number.isNaN(parsedDiscountAmount) || parsedDiscountAmount < 0;
  const statusInvalid = Number.isNaN(parsedStatus);
  const currencyMissing = !formState.currency.trim();
  const orderedAtMissing = !formState.orderedAt;
  const itemsInvalid =
    parsedItems.length === 0 ||
    parsedItems.some((item) => Number.isNaN(item.courseId) || item.courseId <= 0);
  const duplicateCourses = uniqueCourseIds.size !== parsedItems.length;
  const itemsError = itemsInvalid
    ? "Uzupelnij poprawnie pozycje zamowienia."
    : duplicateCourses
      ? "Ten sam kurs moze wystapic w zamowieniu tylko raz."
      : null;

  return createValidationResult(
    [
      ["buyerProfileId", buyerInvalid ? "Wybierz kupujacego." : null],
      ["status", statusInvalid ? "Wybierz status zamowienia." : null],
      ["currency", currencyMissing ? "Uzupelnij walute." : null],
      ["discountAmount", discountInvalid ? "Podaj poprawny rabat." : null],
      ["orderedAt", orderedAtMissing ? "Uzupelnij date zamowienia." : null],
      ["items", itemsError],
    ],
    [
      ...(buyerInvalid ? ["Kupujacy"] : []),
      ...(statusInvalid ? ["Status"] : []),
      ...(currencyMissing ? ["Waluta"] : []),
      ...(discountInvalid ? ["Rabat"] : []),
      ...(orderedAtMissing ? ["Data zamowienia"] : []),
      ...(itemsError ? ["Pozycje zamowienia"] : []),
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

export function toUpdateOrderRequest(
  formState: OrderFormState,
  forceEdit = false
): UpdateOrderRequest {
  return {
    id: formState.id!,
    forceEdit,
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

export function findCourseById(courses: CoursePickerItem[], courseId: string) {
  return courses.find((course) => course.id === Number(courseId)) ?? null;
}
