import { useCallback, useEffect, useState } from "react";
import { fieldOfStudyApi } from "@/features/field-of-studies/api/fieldOfStudyApi";
import {
  getFieldOfStudyValidationResult,
  getFieldOfStudysApiErrorMessage,
  toFieldOfStudyFormState,
  toCreateFieldOfStudyRequest,
  toUpdateFieldOfStudyRequest,
} from "@/features/field-of-studies/mappers/fieldOfStudyMappers";
import type { FieldOfStudy } from "@/features/field-of-studies/types/fieldOfStudy";
import {
  emptyFieldOfStudyFormState,
  initialFieldOfStudyFiltersState,
  numericFieldOfStudySortKeys,
  type FieldOfStudyFormState,
  type FieldOfStudySortKey,
  type EditableFieldOfStudyField,
} from "@/features/field-of-studies/types/fieldOfStudyForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  FieldOfStudySortKey,
  (left: FieldOfStudy, right: FieldOfStudy) => number
> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
};

export function useFieldOfStudiesPage() {
  const [fieldOfStudies, setFieldOfStudys] = useState<FieldOfStudy[]>([]);
  const [searchText, setSearchText] = useState(initialFieldOfStudyFiltersState.searchText);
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
  } = useSelectedEntity<FieldOfStudy, FieldOfStudyFormState, number>({
    emptyFormState: emptyFieldOfStudyFormState,
    getId: (item) => item.id,
    toFormState: toFieldOfStudyFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredFieldOfStudys,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<FieldOfStudy, FieldOfStudySortKey>({
    compareMap: sortComparators,
    filterItem: (item) => item.name.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: fieldOfStudies,
    numericKeys: numericFieldOfStudySortKeys,
  });

  const loadFieldOfStudys = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await fieldOfStudyApi.getAllFieldOfStudies();
      setFieldOfStudys(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading delivery modes:", error);
      setErrorMessage("Nie udalo sie pobrac kierunki z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadFieldOfStudys();
  }, [loadFieldOfStudys]);

  const updateField = useCallback(
    <TField extends EditableFieldOfStudyField>(
      field: TField,
      value: FieldOfStudyFormState[TField]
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
    restoreFormState(fieldOfStudies);
  }, [fieldOfStudies, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getFieldOfStudyValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => fieldOfStudyApi.createFieldOfStudy(toCreateFieldOfStudyRequest(formState))
          : async () => fieldOfStudyApi.updateFieldOfStudy(toUpdateFieldOfStudyRequest(formState)),
      errorMessage: "Nie udalo sie zapisac kierunku.",
      getErrorMessage: (error) =>
        getFieldOfStudysApiErrorMessage(error, "Nie udalo sie zapisac kierunku."),
      logLabel: "saving delivery mode",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedFieldOfStudy = saveResult.data;
      setValidationErrors({});
      setFieldOfStudys((currentFieldOfStudys) => {
        if (isCreatingNow) {
          return [savedFieldOfStudy, ...currentFieldOfStudys];
        }

        return currentFieldOfStudys.map((fieldOfStudy) =>
          fieldOfStudy.id === savedFieldOfStudy.id ? savedFieldOfStudy : fieldOfStudy
        );
      });

      selectEntity(savedFieldOfStudy);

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
      action: async () => fieldOfStudyApi.deleteFieldOfStudy(formState.id!),
      errorMessage: "Nie udalo sie usunac kierunku.",
      getErrorMessage: (error) =>
        getFieldOfStudysApiErrorMessage(error, "Nie udalo sie usunac kierunku."),
      logLabel: "deleting delivery mode",
    });

    if (wasDeleted) {
      await loadFieldOfStudys();
    }
  }, [executeCrudAction, formState.id, loadFieldOfStudys]);

  return {
    fieldOfStudies: filteredFieldOfStudys,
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
    loadFieldOfStudys,
    onSelectFieldOfStudy: selectEntity,
    searchText,
    selectedFieldOfStudyId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
