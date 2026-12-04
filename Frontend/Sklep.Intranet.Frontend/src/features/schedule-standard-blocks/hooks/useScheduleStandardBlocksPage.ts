import { useCallback, useEffect, useState } from "react";
import { scheduleStandardBlockApi } from "@/features/schedule-standard-blocks/api/scheduleStandardBlockApi";
import {
  getScheduleStandardBlockValidationResult,
  getScheduleStandardBlocksApiErrorMessage,
  toCreateScheduleStandardBlockRequest,
  toScheduleStandardBlockFormState,
  toUpdateScheduleStandardBlockRequest,
} from "@/features/schedule-standard-blocks/mappers/scheduleStandardBlockMappers";
import type { ScheduleStandardBlock } from "@/features/schedule-standard-blocks/types/scheduleStandardBlock";
import {
  emptyScheduleStandardBlockFormState,
  initialScheduleStandardBlockFiltersState,
  numericScheduleStandardBlockSortKeys,
  type EditableScheduleStandardBlockField,
  type ScheduleStandardBlockFormState,
  type ScheduleStandardBlockSortKey,
} from "@/features/schedule-standard-blocks/types/scheduleStandardBlockForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  ScheduleStandardBlockSortKey,
  (left: ScheduleStandardBlock, right: ScheduleStandardBlock) => number
> = {
  id: (left, right) => left.id - right.id,
  sortOrder: (left, right) => left.sortOrder - right.sortOrder,
  label: (left, right) => left.label.localeCompare(right.label),
  startTime: (left, right) => left.startMinutes - right.startMinutes,
  endTime: (left, right) => left.endMinutes - right.endMinutes,
};

function matchesSearch(block: ScheduleStandardBlock, searchText: string) {
  const normalized = searchText.trim().toLowerCase();
  if (normalized === "") {
    return true;
  }

  return (
    block.label.toLowerCase().includes(normalized) ||
    String(block.sortOrder).includes(normalized) ||
    String(block.startMinutes).includes(normalized) ||
    String(block.endMinutes).includes(normalized)
  );
}

export function useScheduleStandardBlocksPage() {
  const [blocks, setBlocks] = useState<ScheduleStandardBlock[]>([]);
  const [searchText, setSearchText] = useState(initialScheduleStandardBlockFiltersState.searchText);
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
  } = useSelectedEntity<ScheduleStandardBlock, ScheduleStandardBlockFormState, number>({
    emptyFormState: emptyScheduleStandardBlockFormState,
    getId: (item) => item.id,
    toFormState: toScheduleStandardBlockFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredBlocks,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<ScheduleStandardBlock, ScheduleStandardBlockSortKey>({
    compareMap: sortComparators,
    filterItem: (item) => matchesSearch(item, searchText),
    initialSortDirection: "asc",
    initialSortKey: "sortOrder",
    items: blocks,
    numericKeys: numericScheduleStandardBlockSortKeys,
  });

  const loadBlocks = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await scheduleStandardBlockApi.getAllScheduleStandardBlocks();
      setBlocks(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading schedule standard blocks:", error);
      setErrorMessage("Nie udalo sie pobrac blokow harmonogramu z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadBlocks();
  }, [loadBlocks]);

  const updateField = useCallback(
    <TField extends EditableScheduleStandardBlockField>(
      field: TField,
      value: ScheduleStandardBlockFormState[TField]
    ) => {
      setFormState((currentFormState) => ({
        ...currentFormState,
        [field]: value,
      }));
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    restoreFormState(blocks);
  }, [blocks, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getScheduleStandardBlockValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors as Record<string, string>);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () =>
              scheduleStandardBlockApi.createScheduleStandardBlock(
                toCreateScheduleStandardBlockRequest(formState)
              )
          : async () =>
              scheduleStandardBlockApi.updateScheduleStandardBlock(
                toUpdateScheduleStandardBlockRequest(formState)
              ),
      errorMessage: "Nie udalo sie zapisac bloku harmonogramu.",
      getErrorMessage: (error) =>
        getScheduleStandardBlocksApiErrorMessage(error, "Nie udalo sie zapisac bloku harmonogramu."),
      logLabel: "saving schedule standard block",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const saved = saveResult.data;
      setValidationErrors({});
      setBlocks((current) => {
        if (isCreatingNow) {
          return [...current, saved].sort((a, b) => a.sortOrder - b.sortOrder);
        }

        return current
          .map((item) => (item.id === saved.id ? saved : item))
          .sort((a, b) => a.sortOrder - b.sortOrder);
      });

      selectEntity(saved);

      if (isCreatingNow) {
        setSort("sortOrder", "asc");
        setTableResetToFirstPageKey((currentKey) => currentKey + 1);
      }
    }
  }, [executeCrudActionWithResult, formState, selectEntity, setSort]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => scheduleStandardBlockApi.deleteScheduleStandardBlock(formState.id!),
      errorMessage: "Nie udalo sie usunac bloku harmonogramu.",
      getErrorMessage: (error) =>
        getScheduleStandardBlocksApiErrorMessage(error, "Nie udalo sie usunac bloku harmonogramu."),
      logLabel: "deleting schedule standard block",
    });

    if (wasDeleted) {
      await loadBlocks();
    }
  }, [executeCrudAction, formState.id, loadBlocks]);

  return {
    blocks: filteredBlocks,
    errorMessage,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    loadBlocks,
    onSelectBlock: selectEntity,
    searchText,
    selectedBlockId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
