import { useCallback, useEffect, useState } from "react";
import { scheduleHolidayApi } from "@/features/schedule-holidays/api/scheduleHolidayApi";
import {
  getScheduleHolidayValidationResult,
  getScheduleHolidaysApiErrorMessage,
  normalizeScheduleHolidayDate,
  toCreateScheduleHolidayRequest,
  toScheduleHolidayFormState,
  toUpdateScheduleHolidayRequest,
} from "@/features/schedule-holidays/mappers/scheduleHolidayMappers";
import type { ScheduleHoliday } from "@/features/schedule-holidays/types/scheduleHoliday";
import {
  emptyScheduleHolidayFormState,
  initialScheduleHolidayFiltersState,
  numericScheduleHolidaySortKeys,
  type EditableScheduleHolidayField,
  type ScheduleHolidayFormState,
  type ScheduleHolidaySortKey,
} from "@/features/schedule-holidays/types/scheduleHolidayForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  ScheduleHolidaySortKey,
  (left: ScheduleHoliday, right: ScheduleHoliday) => number
> = {
  id: (left, right) => left.id - right.id,
  date: (left, right) =>
    normalizeScheduleHolidayDate(left.date).localeCompare(normalizeScheduleHolidayDate(right.date)),
  name: (left, right) => left.name.localeCompare(right.name),
};

function matchesSearch(holiday: ScheduleHoliday, searchText: string) {
  const normalized = searchText.trim().toLowerCase();
  if (normalized === "") {
    return true;
  }

  const datePart = normalizeScheduleHolidayDate(holiday.date).toLowerCase();
  return (
    holiday.name.toLowerCase().includes(normalized) || datePart.includes(normalized)
  );
}

export function useScheduleHolidaysPage() {
  const [scheduleHolidays, setScheduleHolidays] = useState<ScheduleHoliday[]>([]);
  const [searchText, setSearchText] = useState(initialScheduleHolidayFiltersState.searchText);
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
  } = useSelectedEntity<ScheduleHoliday, ScheduleHolidayFormState, number>({
    emptyFormState: emptyScheduleHolidayFormState,
    getId: (item) => item.id,
    toFormState: toScheduleHolidayFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredScheduleHolidays,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<ScheduleHoliday, ScheduleHolidaySortKey>({
    compareMap: sortComparators,
    filterItem: (item) => matchesSearch(item, searchText),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: scheduleHolidays,
    numericKeys: numericScheduleHolidaySortKeys,
  });

  const loadScheduleHolidays = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await scheduleHolidayApi.getAllScheduleHolidays();
      setScheduleHolidays(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading schedule holidays:", error);
      setErrorMessage("Nie udalo sie pobrac dni wolnych z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadScheduleHolidays();
  }, [loadScheduleHolidays]);

  const updateField = useCallback(
    <TField extends EditableScheduleHolidayField>(
      field: TField,
      value: ScheduleHolidayFormState[TField]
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
    restoreFormState(scheduleHolidays);
  }, [restoreFormState, scheduleHolidays]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getScheduleHolidayValidationResult(formState);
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
              scheduleHolidayApi.createScheduleHoliday(toCreateScheduleHolidayRequest(formState))
          : async () =>
              scheduleHolidayApi.updateScheduleHoliday(toUpdateScheduleHolidayRequest(formState)),
      errorMessage: "Nie udalo sie zapisac dnia wolnego.",
      getErrorMessage: (error) =>
        getScheduleHolidaysApiErrorMessage(error, "Nie udalo sie zapisac dnia wolnego."),
      logLabel: "saving schedule holiday",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const saved = saveResult.data;
      setValidationErrors({});
      setScheduleHolidays((current) => {
        if (isCreatingNow) {
          return [saved, ...current];
        }

        return current.map((item) => (item.id === saved.id ? saved : item));
      });

      selectEntity(saved);

      if (isCreatingNow) {
        setSort("id", "desc");
        setTableResetToFirstPageKey((currentKey) => currentKey + 1);
      }
    }
  }, [executeCrudActionWithResult, formState, selectEntity, setSort]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => scheduleHolidayApi.deleteScheduleHoliday(formState.id!),
      errorMessage: "Nie udalo sie usunac dnia wolnego.",
      getErrorMessage: (error) =>
        getScheduleHolidaysApiErrorMessage(error, "Nie udalo sie usunac dnia wolnego."),
      logLabel: "deleting schedule holiday",
    });

    if (wasDeleted) {
      await loadScheduleHolidays();
    }
  }, [executeCrudAction, formState.id, loadScheduleHolidays]);

  return {
    scheduleHolidays: filteredScheduleHolidays,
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
    loadScheduleHolidays,
    onSelectScheduleHoliday: selectEntity,
    searchText,
    selectedScheduleHolidayId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
