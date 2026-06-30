import type { SortDirection } from "@/hooks/useSortableList";

export interface DeliveryModeFormState {
  id: number | null;
  name: string;
}

export interface DeliveryModeFiltersState {
  searchText: string;
}

export type DeliveryModeSortKey = "id" | "name";
export type DeliveryModeSortDirection = SortDirection;
export type EditableDeliveryModeField = "name";

export const emptyDeliveryModeFormState: DeliveryModeFormState = {
  id: null,
  name: "",
};

export const initialDeliveryModeFiltersState: DeliveryModeFiltersState = {
  searchText: "",
};

export const numericDeliveryModeSortKeys: readonly DeliveryModeSortKey[] = ["id"];
