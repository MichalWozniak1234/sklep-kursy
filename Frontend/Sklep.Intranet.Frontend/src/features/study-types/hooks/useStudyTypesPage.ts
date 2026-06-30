import { useCallback, useEffect, useState } from "react";
import { studyTypeApi } from "@/features/study-types/api/studyTypeApi";
import {
  getStudyTypeValidationResult,
  getStudyTypesApiErrorMessage,
  toStudyTypeFormState,
  toCreateStudyTypeRequest,
  toUpdateStudyTypeRequest,
} from "@/features/study-types/mappers/studyTypeMappers";
import type { StudyType } from "@/features/study-types/types/studyType";
import {
  emptyStudyTypeFormState,
  initialStudyTypeFiltersState,
  numericStudyTypeSortKeys,
  type StudyTypeFormState,
  type StudyTypeSortKey,
  type EditableStudyTypeField,
} from "@/features/study-types/types/studyTypeForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<StudyTypeSortKey, (left: StudyType, right: StudyType) => number> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
};

export function useStudyTypesPage() {
  const [studyTypes, setStudyTypes] = useState<StudyType[]>([]);
  const [searchText, setSearchText] = useState(initialStudyTypeFiltersState.searchText);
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
  } = useSelectedEntity<StudyType, StudyTypeFormState, number>({
    emptyFormState: emptyStudyTypeFormState,
    getId: (item) => item.id,
    toFormState: toStudyTypeFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredStudyTypes,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<StudyType, StudyTypeSortKey>({
    compareMap: sortComparators,
    filterItem: (item) => item.name.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: studyTypes,
    numericKeys: numericStudyTypeSortKeys,
  });

  const loadStudyTypes = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await studyTypeApi.getAllStudyTypes();
      setStudyTypes(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading study types:", error);
      setErrorMessage("Nie udalo sie pobrac rodzajów studiów z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadStudyTypes();
  }, [loadStudyTypes]);

  const updateField = useCallback(
    <TField extends EditableStudyTypeField>(
      field: TField,
      value: StudyTypeFormState[TField]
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
    restoreFormState(studyTypes);
  }, [studyTypes, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getStudyTypeValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => studyTypeApi.createStudyType(toCreateStudyTypeRequest(formState))
          : async () => studyTypeApi.updateStudyType(toUpdateStudyTypeRequest(formState)),
      errorMessage: "Nie udalo sie zapisac rodzaju studiów.",
      getErrorMessage: (error) =>
        getStudyTypesApiErrorMessage(error, "Nie udalo sie zapisac rodzaju studiów."),
      logLabel: "saving study type",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedStudyType = saveResult.data;
      setValidationErrors({});
      setStudyTypes((currentStudyTypes) => {
        if (isCreatingNow) {
          return [savedStudyType, ...currentStudyTypes];
        }

        return currentStudyTypes.map((studyType) =>
          studyType.id === savedStudyType.id ? savedStudyType : studyType
        );
      });

      selectEntity(savedStudyType);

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
      action: async () => studyTypeApi.deleteStudyType(formState.id!),
      errorMessage: "Nie udalo sie usunac rodzaju studiów.",
      getErrorMessage: (error) =>
        getStudyTypesApiErrorMessage(error, "Nie udalo sie usunac rodzaju studiów."),
      logLabel: "deleting study type",
    });

    if (wasDeleted) {
      await loadStudyTypes();
    }
  }, [executeCrudAction, formState.id, loadStudyTypes]);

  return {
    studyTypes: filteredStudyTypes,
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
    loadStudyTypes,
    onSelectStudyType: selectEntity,
    searchText,
    selectedStudyTypeId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
