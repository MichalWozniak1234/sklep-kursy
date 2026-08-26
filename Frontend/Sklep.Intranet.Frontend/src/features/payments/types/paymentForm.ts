export interface PaymentDetailsFormState {
  id: number | null;
}

export interface PaymentFiltersState {
  searchText: string;
  statusFilter: string;
  orderFilter: string;
  buyerFilter: string;
  paidFrom: string;
  paidTo: string;
}

export type PaymentSortKey =
  | "id"
  | "orderNumber"
  | "buyerFullName"
  | "provider"
  | "statusLabel"
  | "amount"
  | "paidAt"
  | "invoiceNumber"
  | "sourceType"
  | "billingPeriod";

export type PaymentSortDirection = "asc" | "desc";

export const emptyPaymentDetailsFormState: PaymentDetailsFormState = {
  id: null,
};

export const initialPaymentFiltersState: PaymentFiltersState = {
  searchText: "",
  statusFilter: "",
  orderFilter: "",
  buyerFilter: "",
  paidFrom: "",
  paidTo: "",
};

export const numericPaymentSortKeys: PaymentSortKey[] = ["id", "amount"];

export const paymentStatusOptions = [
  { value: "0", label: "Oczekujaca" },
  { value: "1", label: "Oplacona" },
  { value: "2", label: "Nieudana" },
  { value: "3", label: "Zwrocona" },
  { value: "4", label: "Anulowana" },
] as const;
