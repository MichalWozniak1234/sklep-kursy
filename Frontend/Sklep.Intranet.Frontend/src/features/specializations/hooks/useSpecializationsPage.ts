import { useCallback, useEffect, useState } from "react";
import { specializationApi } from "@/features/specializations/api/specializationApi";
import {
  getSpecializationValidationResult,
  getSpecializationsApiErrorMessage,
  toSpecializationFormState,
  toCreateSpecializationRequest,
  toUpdateSpecializationRequest,
} from "@/features/specializations/mappers/specializationMappers";
import type { Specialization } from "@/features/specializations/types/specialization";
import {
  emptySpecializationFormState,
  initialSpecializationFiltersState,
  numericSpecializationSortKeys,
  type SpecializationFormState,
  type SpecializationSortKey,
  type EditableSpecializationField,
} from "@/features/specializations/types/specializationForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  SpecializationSortKey,
  (left: Specialization, right: Specialization) => number
> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
};

export function useSpecializationsPage() {
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [searchText, setSearchText] = useState(initialSpecializationFiltersState.searchText);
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
  } = useSelectedEntity<Specialization, SpecializationFormState, number>({
    emptyFormState: emptySpecializationFormState,
    getId: (item) => item.id,
    toFormState: toSpecializationFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredSpecializations,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<Specialization, SpecializationSortKey>({
    compareMap: sortComparators,
    filterItem: (item) => item.name.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: specializations,
    numericKeys: numericSpecializationSortKeys,
  });

  const loadSpecializations = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await specializationApi.getAllSpecializations();
      setSpecializations(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading delivery modes:", error);
      setErrorMessage("Nie udalo sie pobrac specjalności z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadSpecializations();
  }, [loadSpecializations]);

  const updateField = useCallback(
    <TField extends EditableSpecializationField>(
      field: TField,
      value: SpecializationFormState[TField]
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
    restoreFormState(specializations);
  }, [specializations, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getSpecializationValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => specializationApi.createSpecialization(toCreateSpecializationRequest(formState))
          : async () => specializationApi.updateSpecialization(toUpdateSpecializationRequest(formState)),
      errorMessage: "Nie udalo sie zapisac specjalności.",
      getErrorMessage: (error) =>
        getSpecializationsApiErrorMessage(error, "Nie udalo sie zapisac specjalności."),
      logLabel: "saving delivery mode",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedSpecialization = saveResult.data;
      setValidationErrors({});
      setSpecializations((currentSpecializations) => {
        if (isCreatingNow) {
          return [savedSpecialization, ...currentSpecializations];
        }

        return currentSpecializations.map((specialization) =>
          specialization.id === savedSpecialization.id ? savedSpecialization : specialization
        );
      });

      selectEntity(savedSpecialization);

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
      action: async () => specializationApi.deleteSpecialization(formState.id!),
      errorMessage: "Nie udalo sie usunac specjalności.",
      getErrorMessage: (error) =>
        getSpecializationsApiErrorMessage(error, "Nie udalo sie usunac specjalności."),
      logLabel: "deleting delivery mode",
    });

    if (wasDeleted) {
      await loadSpecializations();
    }
  }, [executeCrudAction, formState.id, loadSpecializations]);

  return {
    specializations: filteredSpecializations,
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
    loadSpecializations,
    onSelectSpecialization: selectEntity,
    searchText,
    selectedSpecializationId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
