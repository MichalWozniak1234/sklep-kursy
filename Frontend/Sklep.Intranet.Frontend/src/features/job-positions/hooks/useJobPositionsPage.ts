import { useCallback, useEffect, useState } from "react";
import { jobPositionApi } from "@/features/job-positions/api/jobPositionApi";
import {
  getJobPositionValidationResult,
  getJobPositionsApiErrorMessage,
  toCreateJobPositionRequest,
  toJobPositionFormState,
  toUpdateJobPositionRequest,
} from "@/features/job-positions/mappers/jobPositionMappers";
import type { JobPosition } from "@/features/job-positions/types/jobPosition";
import {
  emptyJobPositionFormState,
  initialJobPositionFiltersState,
  numericJobPositionSortKeys,
  type JobPositionFormState,
  type JobPositionSortKey,
} from "@/features/job-positions/types/jobPositionForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<JobPositionSortKey, (left: JobPosition, right: JobPosition) => number> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
  code: (left, right) => left.code.localeCompare(right.code),
};

export function useJobPositionsPage() {
  const [jobPositions, setJobPositions] = useState<JobPosition[]>([]);
  const [searchText, setSearchText] = useState(initialJobPositionFiltersState.searchText);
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
  } = useSelectedEntity<JobPosition, JobPositionFormState, number>({
    emptyFormState: emptyJobPositionFormState,
    getId: (item) => item.id,
    toFormState: toJobPositionFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredJobPositions,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<JobPosition, JobPositionSortKey>({
    compareMap: sortComparators,
    filterItem: (item) =>
      item.name.toLowerCase().includes(searchText.toLowerCase()) ||
      item.code.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: jobPositions,
    numericKeys: numericJobPositionSortKeys,
  });

  const loadJobPositions = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await jobPositionApi.getAllJobPositions();
      setJobPositions(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading jobPositions:", error);
      setErrorMessage("Nie udalo sie pobrac funkcji z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadJobPositions();
  }, [loadJobPositions]);

  const updateField = useCallback(
    (field: "name" | "code", value: string) => {
      setFormState((current) => ({ ...current, [field]: value }));
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    restoreFormState(jobPositions);
  }, [jobPositions, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getJobPositionValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => jobPositionApi.createJobPosition(toCreateJobPositionRequest(formState))
          : async () => jobPositionApi.updateJobPosition(toUpdateJobPositionRequest(formState)),
      errorMessage: "Nie udalo sie zapisac funkcji.",
      getErrorMessage: (error) =>
        getJobPositionsApiErrorMessage(error, "Nie udalo sie zapisac funkcji."),
      logLabel: "saving jobPosition",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const saved = saveResult.data;
      setValidationErrors({});
      setJobPositions((current) =>
        isCreatingNow
          ? [saved, ...current]
          : current.map((item) => (item.id === saved.id ? saved : item))
      );
      selectEntity(saved);

      if (isCreatingNow) {
        setSort("id", "desc");
        setTableResetToFirstPageKey((key) => key + 1);
      }
    }
  }, [executeCrudActionWithResult, formState, selectEntity, setSort]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => jobPositionApi.deleteJobPosition(formState.id!),
      errorMessage: "Nie udalo sie usunac funkcji.",
      getErrorMessage: (error) =>
        getJobPositionsApiErrorMessage(error, "Nie udalo sie usunac funkcji."),
      logLabel: "deleting jobPosition",
    });

    if (wasDeleted) {
      await loadJobPositions();
    }
  }, [executeCrudAction, formState.id, loadJobPositions]);

  return {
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
    jobPositions: filteredJobPositions,
    loadJobPositions,
    onSelectJobPosition: selectEntity,
    searchText,
    selectedJobPositionId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
