export interface OrderItemDetailsFormState {
  id: number | null;
}

export interface OrderItemFiltersState {
  searchText: string;
  orderFilter: string;
  courseEditionFilter: string;
}

export type OrderItemSortKey =
  | "id"
  | "orderNumber"
  | "courseCode"
  | "courseTitle"
  | "quantity"
  | "lineTotal";

export type OrderItemSortDirection = "asc" | "desc";

export const emptyOrderItemDetailsFormState: OrderItemDetailsFormState = {
  id: null,
};

export const initialOrderItemFiltersState: OrderItemFiltersState = {
  searchText: "",
  orderFilter: "",
  courseEditionFilter: "",
};

export const numericOrderItemSortKeys: OrderItemSortKey[] = [
  "id",
  "quantity",
  "lineTotal",
];
