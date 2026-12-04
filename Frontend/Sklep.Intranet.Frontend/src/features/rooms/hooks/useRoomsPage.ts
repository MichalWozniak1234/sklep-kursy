import { useCallback, useEffect, useMemo, useState } from "react";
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
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

export function useRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [searchText, setSearchTextState] = useState(initialRoomFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialRoomFiltersState.searchText);
  const [sortKey, setSortKey] = useState<RoomSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const {
    formState,
    isCreating,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<Room, RoomFormState, number>({
    emptyFormState: emptyRoomFormState,
    getId: (item) => item.id,
    toFormState: toRoomFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const setSearchText = useCallback((value: string) => {
    setSearchTextState(value);
  }, []);

  const handleSortChange = useCallback((nextSortKey: RoomSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(numericRoomSortKeys.includes(nextSortKey) ? "desc" : "asc");
      return nextSortKey;
    });
    setPage(1);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchText]);

  const serverSearch = useMemo(() => toServerSearch(debouncedSearch), [debouncedSearch]);

  const loadRooms = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await roomApi.getRoomList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        sortKey,
        sortDirection,
      });
      setRooms(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading rooms:", error);
      setRooms(emptyPagedResult<Room>().items);
      setTotalCount(0);
      setErrorMessage("Nie udalo sie pobrac sal z API.");
    } finally {
      setIsLoading(false);
    }
  }, [page, serverSearch, sortDirection, sortKey]);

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
    if (selectedRoom) {
      selectEntity(selectedRoom);
      return;
    }

    resetSelection();
  }, [resetSelection, selectEntity, selectedRoom]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    setSelectedRoom(null);
    resetSelection(true);
  }, [resetSelection]);

  const handleSelectRoom = useCallback(
    (room: Room) => {
      setValidationErrors({});
      setErrorMessage("");
      setSelectedRoom(room);
      selectEntity(room);
    },
    [selectEntity]
  );

  const handleSave = useCallback(async () => {
    const validationResult = getRoomValidationResult(formState);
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
      setSelectedRoom(savedRoom);
      selectEntity(savedRoom);

      if (isCreatingNow) {
        setSortKey("id");
        setSortDirection("desc");
        setPage(1);
      }

      await loadRooms();
    }
  }, [executeCrudActionWithResult, formState, loadRooms, selectEntity]);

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
      setSelectedRoom(null);
      resetSelection();
      await loadRooms();
    }
  }, [executeCrudAction, formState.id, loadRooms, resetSelection]);

  const handleNormalizeSortOrder = useCallback(async () => {
    const selectedIdToRefresh = formState.id;

    const wasSuccessful = await executeCrudAction({
      action: async () => {
        await roomApi.normalizeRoomSortOrder();
      },
      errorMessage: "Nie udalo sie przeliczyc kolejnosci sal.",
      getErrorMessage: (error) =>
        getRoomsApiErrorMessage(error, "Nie udalo sie przeliczyc kolejnosci sal."),
      logLabel: "normalizing room sort order",
      successMessage: "Przeliczono kolejnosc sal (10, 20, 30...).",
    });

    if (!wasSuccessful) {
      return;
    }

    await loadRooms();

    if (selectedIdToRefresh === null) {
      return;
    }

    try {
      const room = await roomApi.getRoom(selectedIdToRefresh);
      setSelectedRoom(room);
      selectEntity(room);
    } catch (error) {
      console.error("Error while refreshing room after sort normalize:", error);
    }
  }, [executeCrudAction, formState.id, loadRooms, selectEntity]);

  const applyMovedRoom = useCallback(
    async (movedRoom: Room) => {
      setSelectedRoom(movedRoom);
      selectEntity(movedRoom);
      await loadRooms();
    },
    [loadRooms, selectEntity]
  );

  const handleMoveSortUp = useCallback(async () => {
    const roomId = formState.id;
    if (roomId === null) {
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action: async () => roomApi.moveRoomSortUp(roomId),
      errorMessage: "Nie udalo sie zmienic kolejnosci sali.",
      getErrorMessage: (error) =>
        getRoomsApiErrorMessage(error, "Nie udalo sie zmienic kolejnosci sali."),
      logLabel: "moving room sort up",
      successMessage: "Zaktualizowano kolejnosc.",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      await applyMovedRoom(saveResult.data);
    }
  }, [applyMovedRoom, executeCrudActionWithResult, formState.id]);

  const handleMoveSortDown = useCallback(async () => {
    const roomId = formState.id;
    if (roomId === null) {
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action: async () => roomApi.moveRoomSortDown(roomId),
      errorMessage: "Nie udalo sie zmienic kolejnosci sali.",
      getErrorMessage: (error) =>
        getRoomsApiErrorMessage(error, "Nie udalo sie zmienic kolejnosci sali."),
      logLabel: "moving room sort down",
      successMessage: "Zaktualizowano kolejnosc.",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      await applyMovedRoom(saveResult.data);
    }
  }, [applyMovedRoom, executeCrudActionWithResult, formState.id]);

  return {
    rooms,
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
    onSelectRoom: handleSelectRoom,
    page,
    searchText,
    selectedRoomId: selectedId,
    setPage,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    totalCount,
    updateField,
    validationErrors,
  };
}
