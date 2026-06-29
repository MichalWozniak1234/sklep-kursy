import { useCallback, useEffect, useState } from "react";
import { universityApi } from "@/features/universities/api/universityApi";
import {
  getUniversityValidationResult,
  getuniversitiesApiErrorMessage,
  toUniversityFormState,
  toCreateUniversityRequest,
  toUpdateUniversityRequest,
} from "@/features/universities/mappers/universityMappers";
import type { University } from "@/features/universities/types/university";
import {
  emptyUniversityFormState,
  initialUniversityFiltersState,
  numericUniversitySortKeys,
  type UniversityFormState,
  type UniversitySortKey,
  type EditableUniversityField,
} from "@/features/universities/types/universityForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  UniversitySortKey,
  (left: University, right: University) => number
> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
};

export function useUniversitiesPage() {
  const [universities, setuniversities] = useState<University[]>([]);
  const [searchText, setSearchText] = useState(initialUniversityFiltersState.searchText);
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
  } = useSelectedEntity<University, UniversityFormState, number>({
    emptyFormState: emptyUniversityFormState,
    getId: (item) => item.id,
    toFormState: toUniversityFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filtereduniversities,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<University, UniversitySortKey>({
    compareMap: sortComparators,
    filterItem: (item) => item.name.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: universities,
    numericKeys: numericUniversitySortKeys,
  });

  const loaduniversities = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await universityApi.getAllUniversities();
      setuniversities(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading delivery modes:", error);
      setErrorMessage("Nie udalo sie pobrac uczelnie z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loaduniversities();
  }, [loaduniversities]);

  const updateField = useCallback(
    <TField extends EditableUniversityField>(
      field: TField,
      value: UniversityFormState[TField]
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
    restoreFormState(universities);
  }, [universities, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getUniversityValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => universityApi.createUniversity(toCreateUniversityRequest(formState))
          : async () => universityApi.updateUniversity(toUpdateUniversityRequest(formState)),
      errorMessage: "Nie udalo sie zapisac uczelni.",
      getErrorMessage: (error) =>
        getuniversitiesApiErrorMessage(error, "Nie udalo sie zapisac uczelni."),
      logLabel: "saving delivery mode",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedUniversity = saveResult.data;
      setValidationErrors({});
      setuniversities((currentuniversities) => {
        if (isCreatingNow) {
          return [savedUniversity, ...currentuniversities];
        }

        return currentuniversities.map((university) =>
          university.id === savedUniversity.id ? savedUniversity : university
        );
      });

      selectEntity(savedUniversity);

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
      action: async () => universityApi.deleteUniversity(formState.id!),
      errorMessage: "Nie udalo sie usunac uczelni.",
      getErrorMessage: (error) =>
        getuniversitiesApiErrorMessage(error, "Nie udalo sie usunac uczelni."),
      logLabel: "deleting delivery mode",
    });

    if (wasDeleted) {
      await loaduniversities();
    }
  }, [executeCrudAction, formState.id, loaduniversities]);

  return {
    universities: filtereduniversities,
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
    loaduniversities,
    onSelectUniversity: selectEntity,
    searchText,
    selectedUniversityId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
