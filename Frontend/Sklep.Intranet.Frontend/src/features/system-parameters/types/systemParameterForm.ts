import type { SortDirection } from "@/hooks/useSortableList";
import type { SystemParameterValueType } from "@/features/system-parameters/types/systemParameter";

export interface SystemParameterFormState {
  id: number | null;
  key: string;
  name: string;
  description: string;
  value: string;
  valueType: SystemParameterValueType;
  isEditable: boolean;
}

export interface SystemParameterFiltersState {
  searchText: string;
}

export type SystemParameterSortKey = "id" | "key" | "name" | "value" | "valueType";
export type SystemParameterSortDirection = SortDirection;
export type EditableSystemParameterField = "value";

export const emptySystemParameterFormState: SystemParameterFormState = {
  id: null,
  key: "",
  name: "",
  description: "",
  value: "",
  valueType: 0,
  isEditable: true,
};

export const initialSystemParameterFiltersState: SystemParameterFiltersState = {
  searchText: "",
};

export const numericSystemParameterSortKeys: readonly SystemParameterSortKey[] = [
  "id",
  "valueType",
];
