import { useCallback, useEffect, useState } from "react";
import { roomApi } from "@/features/rooms/api/roomApi";
import {
  getRoomValidationResult,
  getRoomsApiErrorMessage,
  toCreateRoomRequest,
  toRoomFormState,
  toUpdateRoomRequest,
} from "@/features/rooms/mappers/roomMappers";
import type { Room } from "@/features/rooms/types/room";
import {
  emptyRoomFormState,
  initialRoomFiltersState,
  numericRoomSortKeys,
  type EditableRoomField,
  type RoomFormState,
  type RoomSortKey,
} from "@/features/rooms/types/roomForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<RoomSortKey, (left: Room, right: Room) => number> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
  capacity: (left, right) => left.capacity - right.capacity,
  sortOrder: (left, right) => left.sortOrder - right.sortOrder,
};

export function useRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [searchText, setSearchText] = useState(initialRoomFiltersState.searchText);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const {
    formState,
    isCreating,
    restoreFormState,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<Room, RoomFormState, number>({
    emptyFormState: emptyRoomFormState,
    getId: (item) => item.id,
    toFormState: toRoomFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredRooms,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<Room, RoomSortKey>({
    compareMap: sortComparators,
    filterItem: (item) => item.name.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: rooms,
    numericKeys: numericRoomSortKeys,
  });

  const loadRooms = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await roomApi.getAllRooms();
      setRooms(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading rooms:", error);
      setErrorMessage("Nie udalo sie pobrac sal z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadRooms();
  }, [loadRooms]);

  const updateField = useCallback(
    <TField extends EditableRoomField>(field: TField, value: RoomFormState[TField]) => {
      setFormState((currentFormState) => ({
        ...currentFormState,
        [field]: value,
      }));
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    restoreFormState(rooms);
  }, [rooms, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getRoomValidationResult(formState, rooms);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors as Record<string, string>);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => roomApi.createRoom(toCreateRoomRequest(formState))
          : async () => roomApi.updateRoom(toUpdateRoomRequest(formState)),
      errorMessage: "Nie udalo sie zapisac sali.",
      getErrorMessage: (error) => getRoomsApiErrorMessage(error, "Nie udalo sie zapisac sali."),
      logLabel: "saving room",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedRoom = saveResult.data;
      setValidationErrors({});
      setRooms((currentRooms) => {
        if (isCreatingNow) {
          return [savedRoom, ...currentRooms];
        }

        return currentRooms.map((room) => (room.id === savedRoom.id ? savedRoom : room));
      });

      selectEntity(savedRoom);

      if (isCreatingNow) {
        setSort("id", "desc");
        setTableResetToFirstPageKey((currentKey) => currentKey + 1);
      }
    }
  }, [executeCrudActionWithResult, formState, rooms, selectEntity, setSort]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => roomApi.deleteRoom(formState.id!),
      errorMessage: "Nie udalo sie usunac sali.",
      getErrorMessage: (error) => getRoomsApiErrorMessage(error, "Nie udalo sie usunac sali."),
      logLabel: "deleting room",
    });

    if (wasDeleted) {
      await loadRooms();
    }
  }, [executeCrudAction, formState.id, loadRooms]);

  const handleNormalizeSortOrder = useCallback(async () => {
    const wasSuccessful = await executeCrudAction({
      action: async () => {
        const list = await roomApi.normalizeRoomSortOrder();
        setRooms(list);
        syncSelection(list);
      },
      errorMessage: "Nie udalo sie przeliczyc kolejnosci sal.",
      getErrorMessage: (error) =>
        getRoomsApiErrorMessage(error, "Nie udalo sie przeliczyc kolejnosci sal."),
      logLabel: "normalizing room sort order",
      successMessage: "Przeliczono kolejnosc sal (10, 20, 30...).",
    });

    if (wasSuccessful) {
      setTableResetToFirstPageKey((currentKey) => currentKey + 1);
    }
  }, [executeCrudAction, syncSelection]);

  const handleMoveSortUp = useCallback(async () => {
    const roomId = formState.id;
    if (roomId === null) {
      return;
    }

    const wasSuccessful = await executeCrudAction({
      action: async () => {
        await roomApi.moveRoomSortUp(roomId);
        const list = await roomApi.getAllRooms();
        setRooms(list);
        syncSelection(list);
      },
      errorMessage: "Nie udalo sie zmienic kolejnosci sali.",
      getErrorMessage: (error) =>
        getRoomsApiErrorMessage(error, "Nie udalo sie zmienic kolejnosci sali."),
      logLabel: "moving room sort up",
      successMessage: "Zaktualizowano kolejnosc.",
    });

    if (wasSuccessful) {
      setTableResetToFirstPageKey((currentKey) => currentKey + 1);
    }
  }, [executeCrudAction, formState.id, syncSelection]);

  const handleMoveSortDown = useCallback(async () => {
    const roomId = formState.id;
    if (roomId === null) {
      return;
    }

    const wasSuccessful = await executeCrudAction({
      action: async () => {
        await roomApi.moveRoomSortDown(roomId);
        const list = await roomApi.getAllRooms();
        setRooms(list);
        syncSelection(list);
      },
      errorMessage: "Nie udalo sie zmienic kolejnosci sali.",
      getErrorMessage: (error) =>
        getRoomsApiErrorMessage(error, "Nie udalo sie zmienic kolejnosci sali."),
      logLabel: "moving room sort down",
      successMessage: "Zaktualizowano kolejnosc.",
    });

    if (wasSuccessful) {
      setTableResetToFirstPageKey((currentKey) => currentKey + 1);
    }
  }, [executeCrudAction, formState.id, syncSelection]);

  return {
    rooms: filteredRooms,
    errorMessage,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleMoveSortDown,
    handleMoveSortUp,
    handleNormalizeSortOrder,
    handleSave,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    loadRooms,
    onSelectRoom: selectEntity,
    searchText,
    selectedRoomId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
