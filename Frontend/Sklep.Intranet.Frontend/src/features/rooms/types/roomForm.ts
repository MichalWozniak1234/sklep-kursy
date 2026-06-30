import type { SortDirection } from "@/hooks/useSortableList";

export interface RoomFormState {
  id: number | null;
  name: string;
  capacity: string;
  sortOrder: string;
  isOnline: boolean;
  isComputerRoom: boolean;
  allowsConcurrentMeetings: boolean;
  isActive: boolean;
}

export interface RoomFiltersState {
  searchText: string;
}

export type RoomSortKey = "id" | "name" | "capacity" | "sortOrder";
export type RoomSortDirection = SortDirection;
export type EditableRoomField =
  | "name"
  | "capacity"
  | "sortOrder"
  | "isOnline"
  | "isComputerRoom"
  | "allowsConcurrentMeetings"
  | "isActive";

export const emptyRoomFormState: RoomFormState = {
  id: null,
  name: "",
  capacity: "",
  sortOrder: "0",
  isOnline: false,
  isComputerRoom: false,
  allowsConcurrentMeetings: false,
  isActive: true,
};

export const initialRoomFiltersState: RoomFiltersState = {
  searchText: "",
};

export const numericRoomSortKeys: readonly RoomSortKey[] = ["id", "capacity", "sortOrder"];
