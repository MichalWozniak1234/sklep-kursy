export type OrderSortKey =
  | "id"
  | "orderNumber"
  | "buyerFullName"
  | "statusLabel"
  | "orderedAt"
  | "totalAmount";

export type OrderSortDirection = "asc" | "desc";

export interface OrderItemFormState {
  courseId: string;
  enrollmentCount: number;
  sourceOrderItemId: number | null;
}

export interface OrderFormState {
  id: number | null;
  orderNumber: string;
  buyerProfileId: string;
  status: string;
  currency: string;
  discountAmount: string;
  orderedAt: string;
  paidAt: string;
  items: OrderItemFormState[];
}

export interface OrderFiltersState {
  searchText: string;
  statusFilter: string;
  buyerFilter: string;
}

export type EditableOrderField = keyof Omit<OrderFormState, "items">;
export type EditableOrderItemField = "courseId";

function createInitialOrderedAt() {
  return new Date().toISOString().slice(0, 16);
}

export function createEmptyOrderItemFormState(): OrderItemFormState {
  return {
    courseId: "",
    enrollmentCount: 0,
    sourceOrderItemId: null,
  };
}

export function createEmptyOrderFormState(): OrderFormState {
  return {
    id: null,
    orderNumber: "",
    buyerProfileId: "",
    status: "0",
    currency: "PLN",
    discountAmount: "0",
    orderedAt: createInitialOrderedAt(),
    paidAt: "",
    items: [createEmptyOrderItemFormState()],
  };
}

export const emptyOrderFormState = createEmptyOrderFormState();

export const initialOrderFiltersState: OrderFiltersState = {
  searchText: "",
  statusFilter: "",
  buyerFilter: "",
};

export const numericOrderSortKeys: OrderSortKey[] = ["id", "totalAmount"];

export const orderStatusOptions = [
  { value: "0", label: "Szkic" },
  { value: "1", label: "Oczekuje na platnosc" },
  { value: "2", label: "Oplacone" },
  { value: "3", label: "Anulowane" },
  { value: "4", label: "Zwrocone" },
  { value: "5", label: "Zakonczone" },
] as const;
