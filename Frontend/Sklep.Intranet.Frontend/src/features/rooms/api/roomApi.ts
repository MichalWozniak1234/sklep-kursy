import { apiClient } from "@/api/axios";
import type { CreateRoomRequest, Room, UpdateRoomRequest } from "@/features/rooms/types/room";
import type { RoomSortKey } from "@/features/rooms/types/roomForm";
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, type PagedResult } from "@/types/paging";

export interface RoomListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  sortKey?: RoomSortKey;
  sortDirection?: SortDirection;
}

export const roomApi = {
  async getRoomList(query: RoomListQuery = {}): Promise<PagedResult<Room>> {
    const response = await apiClient.get<PagedResult<Room>>("/rooms", {
      params: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        search: query.search || undefined,
        sortKey: query.sortKey,
        sortDirection: query.sortDirection,
      },
    });
    return response.data;
  },

  async getAllRooms(): Promise<Room[]> {
    const response = await apiClient.get<Room[]>("/rooms/picker");
    return response.data;
  },

  async getRoom(id: number): Promise<Room> {
    const response = await apiClient.get<Room>(`/rooms/${id}`);
    return response.data;
  },

  async createRoom(request: CreateRoomRequest): Promise<Room> {
    const response = await apiClient.post<Room>("/rooms", request);
    return response.data;
  },

  async updateRoom(request: UpdateRoomRequest): Promise<Room> {
    const response = await apiClient.put<Room>(`/rooms/${request.id}`, request);
    return response.data;
  },

  async deleteRoom(id: number): Promise<void> {
    await apiClient.delete(`/rooms/${id}`);
  },

  async normalizeRoomSortOrder(): Promise<Room[]> {
    const response = await apiClient.post<Room[]>("/rooms/normalize-sort-order");
    return response.data;
  },

  async moveRoomSortUp(id: number): Promise<Room> {
    const response = await apiClient.post<Room>(`/rooms/${id}/move-sort-up`);
    return response.data;
  },

  async moveRoomSortDown(id: number): Promise<Room> {
    const response = await apiClient.post<Room>(`/rooms/${id}/move-sort-down`);
    return response.data;
  },
};
