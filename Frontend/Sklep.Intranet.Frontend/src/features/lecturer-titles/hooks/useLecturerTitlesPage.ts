import { useCallback, useEffect, useState } from "react";
import { lecturerTitleApi } from "@/features/lecturer-titles/api/lecturerTitleApi";
import {
  getLecturerTitleValidationResult,
  getLecturerTitlesApiErrorMessage,
  toCreateLecturerTitleRequest,
  toLecturerTitleFormState,
  toUpdateLecturerTitleRequest,
} from "@/features/lecturer-titles/mappers/lecturerTitleMappers";
import type { LecturerTitle } from "@/features/lecturer-titles/types/lecturerTitle";
import {
  emptyLecturerTitleFormState,
  initialLecturerTitleFiltersState,
  numericLecturerTitleSortKeys,
  type EditableLecturerTitleField,
  type LecturerTitleFormState,
  type LecturerTitleSortKey,
} from "@/features/lecturer-titles/types/lecturerTitleForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  LecturerTitleSortKey,
  (left: LecturerTitle, right: LecturerTitle) => number
> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
};

export function useLecturerTitlesPage() {
  const [lecturerTitles, setLecturerTitles] = useState<LecturerTitle[]>([]);
  const [searchText, setSearchText] = useState(initialLecturerTitleFiltersState.searchText);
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
  } = useSelectedEntity<LecturerTitle, LecturerTitleFormState, number>({
    emptyFormState: emptyLecturerTitleFormState,
    getId: (item) => item.id,
    toFormState: toLecturerTitleFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredLecturerTitles,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<LecturerTitle, LecturerTitleSortKey>({
    compareMap: sortComparators,
    filterItem: (item) => item.name.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: lecturerTitles,
    numericKeys: numericLecturerTitleSortKeys,
  });

  const loadLecturerTitles = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await lecturerTitleApi.getAllLecturerTitles();
      setLecturerTitles(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading lecturer titles:", error);
      setErrorMessage("Nie udalo sie pobrac tytulow prowadzacych z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadLecturerTitles();
  }, [loadLecturerTitles]);

  const updateField = useCallback(
    <TField extends EditableLecturerTitleField>(
      field: TField,
      value: LecturerTitleFormState[TField]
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
    restoreFormState(lecturerTitles);
  }, [lecturerTitles, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getLecturerTitleValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => lecturerTitleApi.createLecturerTitle(toCreateLecturerTitleRequest(formState))
          : async () => lecturerTitleApi.updateLecturerTitle(toUpdateLecturerTitleRequest(formState)),
      errorMessage: "Nie udalo sie zapisac tytulu prowadzacego.",
      getErrorMessage: (error) =>
        getLecturerTitlesApiErrorMessage(error, "Nie udalo sie zapisac tytulu prowadzacego."),
      logLabel: "saving lecturer title",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedLecturerTitle = saveResult.data;
      setValidationErrors({});
      setLecturerTitles((currentLecturerTitles) => {
        if (isCreatingNow) {
          return [savedLecturerTitle, ...currentLecturerTitles];
        }

        return currentLecturerTitles.map((lecturerTitle) =>
          lecturerTitle.id === savedLecturerTitle.id ? savedLecturerTitle : lecturerTitle
        );
      });
      selectEntity(savedLecturerTitle);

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
      action: async () => lecturerTitleApi.deleteLecturerTitle(formState.id!),
      errorMessage: "Nie udalo sie usunac tytulu prowadzacego.",
      getErrorMessage: (error) =>
        getLecturerTitlesApiErrorMessage(error, "Nie udalo sie usunac tytulu prowadzacego."),
      logLabel: "deleting lecturer title",
    });

    if (wasDeleted) {
      await loadLecturerTitles();
    }
  }, [executeCrudAction, formState.id, loadLecturerTitles]);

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
    lecturerTitles: filteredLecturerTitles,
    loadLecturerTitles,
    onSelectLecturerTitle: selectEntity,
    searchText,
    selectedLecturerTitleId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
