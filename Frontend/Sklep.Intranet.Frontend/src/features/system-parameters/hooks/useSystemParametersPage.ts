import { useCallback, useEffect, useState } from "react";
import { systemParameterApi } from "@/features/system-parameters/api/systemParameterApi";
import {
  getSystemParameterValidationResult,
  toSystemParameterFormState,
  toUpdateSystemParameterRequest,
} from "@/features/system-parameters/mappers/systemParameterMappers";
import type { SystemParameter } from "@/features/system-parameters/types/systemParameter";
import {
  emptySystemParameterFormState,
  initialSystemParameterFiltersState,
  numericSystemParameterSortKeys,
  type EditableSystemParameterField,
  type SystemParameterFormState,
  type SystemParameterSortKey,
} from "@/features/system-parameters/types/systemParameterForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  SystemParameterSortKey,
  (left: SystemParameter, right: SystemParameter) => number
> = {
  id: (left, right) => left.id - right.id,
  key: (left, right) => left.key.localeCompare(right.key),
  name: (left, right) => left.name.localeCompare(right.name),
  value: (left, right) => left.value.localeCompare(right.value),
  valueType: (left, right) => left.valueType - right.valueType,
};

export function useSystemParametersPage() {
  const [systemParameters, setSystemParameters] = useState<SystemParameter[]>([]);
  const [searchText, setSearchText] = useState(initialSystemParameterFiltersState.searchText);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const {
    formState,
    restoreFormState,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<SystemParameter, SystemParameterFormState, number>({
    emptyFormState: emptySystemParameterFormState,
    getId: (item) => item.id,
    toFormState: toSystemParameterFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage, setSuccessMessage);

  const {
    items: filteredSystemParameters,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<SystemParameter, SystemParameterSortKey>({
    compareMap: sortComparators,
    filterItem: (item) => {
      const normalizedSearchText = searchText.toLowerCase();
      const haystack = `${item.key} ${item.name} ${item.description} ${item.value}`.toLowerCase();
      return haystack.includes(normalizedSearchText);
    },
    initialSortDirection: "asc",
    initialSortKey: "id",
    items: systemParameters,
    numericKeys: numericSystemParameterSortKeys,
  });

  const loadSystemParameters = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await systemParameterApi.getAllSystemParameters();
      setSystemParameters(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading system parameters:", error);
      setErrorMessage("Nie udalo sie pobrac parametrow systemu z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadSystemParameters();
  }, [loadSystemParameters]);

  const updateField = useCallback(
    <TField extends EditableSystemParameterField>(
      field: TField,
      value: SystemParameterFormState[TField]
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
    restoreFormState(systemParameters);
  }, [restoreFormState, systemParameters]);

  const handleSave = useCallback(async () => {
    const validationResult = getSystemParameterValidationResult(formState);

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const wasSaved = await executeCrudAction({
      action: async () =>
        systemParameterApi.updateSystemParameter(toUpdateSystemParameterRequest(formState)),
      errorMessage: "Nie udalo sie zapisac parametru systemu.",
      logLabel: "saving system parameter",
      successMessage: "zapisano pomyslnie",
    });

    if (wasSaved) {
      setValidationErrors({});
      await loadSystemParameters();
    }
  }, [executeCrudAction, formState, loadSystemParameters]);

  return {
    errorMessage,
    formState,
    handleCancel,
    handleSave,
    handleSortChange,
    isLoading,
    isSaving,
    loadSystemParameters,
    onSelectSystemParameter: selectEntity,
    searchText,
    selectedSystemParameterId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    systemParameters: filteredSystemParameters,
    updateField,
    validationErrors,
  };
}
