import { apiClient } from "@/api/axios";
import type { CreateRoomRequest, Room, UpdateRoomRequest } from "@/features/rooms/types/room";

export const roomApi = {
  async getAllRooms(): Promise<Room[]> {
    const response = await apiClient.get<Room[]>("/rooms");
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
