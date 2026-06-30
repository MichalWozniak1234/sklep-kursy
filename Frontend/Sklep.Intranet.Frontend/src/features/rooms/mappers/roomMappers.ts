import axios from "axios";
import type { CreateRoomRequest, Room, UpdateRoomRequest } from "@/features/rooms/types/room";
import type { RoomFormState } from "@/features/rooms/types/roomForm";
import { createValidationResult } from "@/utils/validation";

function parseNonNegativeInt(raw: string, label: string): { value: number | null; error: string | null } {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return { value: null, error: `Uzupelnij ${label}.` };
  }

  const value = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(value) || value < 0) {
    return { value: null, error: `${label} musi byc liczba calkowita nieujemna.` };
  }

  return { value, error: null };
}

export function toRoomFormState(room: Room): RoomFormState {
  return {
    id: room.id,
    name: room.name,
    capacity: String(room.capacity),
    sortOrder: String(room.sortOrder),
    isOnline: room.isOnline,
    isComputerRoom: room.isComputerRoom,
    allowsConcurrentMeetings: room.allowsConcurrentMeetings,
    isActive: room.isActive,
  };
}

export function getRoomValidationResult(formState: RoomFormState, existingRooms: Room[]) {
  const nameMissing = !formState.name.trim();
  const capacityParsed = parseNonNegativeInt(formState.capacity, "pojemnosc");
  const sortParsed = parseNonNegativeInt(formState.sortOrder, "kolejnosc sortowania");

  let sortOrderDuplicate: string | null = null;
  if (sortParsed.value !== null) {
    const conflict = existingRooms.find(
      (room) => room.sortOrder === sortParsed.value && room.id !== formState.id
    );
    if (conflict) {
      sortOrderDuplicate = `Sala "${conflict.name}" ma juz kolejnosc ${sortParsed.value}. Zmien wartosc albo uzyj Wyzej/Nizej albo przelicz w filtrach.`;
    }
  }

  const fieldErrors: [string, string | null][] = [
    ["name", nameMissing ? "Uzupelnij nazwe sali." : null],
    ["capacity", capacityParsed.error],
    ["sortOrder", sortParsed.error ?? sortOrderDuplicate],
  ];

  const missingLabels: string[] = [];
  if (nameMissing) {
    missingLabels.push("Nazwa");
  }
  if (capacityParsed.error) {
    missingLabels.push("Pojemnosc");
  }
  if (sortParsed.error) {
    missingLabels.push("Kolejnosc");
  }
  if (sortOrderDuplicate) {
    missingLabels.push("Kolejnosc sortowania");
  }

  return createValidationResult(fieldErrors, missingLabels);
}

export function getRoomsApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateRoomRequest(formState: RoomFormState): CreateRoomRequest {
  const capacity = Number.parseInt(formState.capacity.trim(), 10);
  const sortOrder = Number.parseInt(formState.sortOrder.trim(), 10);

  return {
    name: formState.name.trim(),
    capacity: Number.isFinite(capacity) ? capacity : 0,
    isOnline: formState.isOnline,
    isComputerRoom: formState.isComputerRoom,
    allowsConcurrentMeetings: formState.allowsConcurrentMeetings,
    isActive: formState.isActive,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
}

export function toUpdateRoomRequest(formState: RoomFormState): UpdateRoomRequest {
  if (formState.id === null) {
    throw new Error("Room id is required.");
  }

  return {
    id: formState.id,
    ...toCreateRoomRequest(formState),
  };
}
