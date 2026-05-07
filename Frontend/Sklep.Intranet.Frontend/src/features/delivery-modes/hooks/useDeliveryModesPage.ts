import { useCallback, useEffect, useState } from "react";
import { deliveryModeApi } from "@/features/delivery-modes/api/deliveryModeApi";
import {
  getDeliveryModeValidationResult,
  getDeliveryModesApiErrorMessage,
  toDeliveryModeFormState,
  toCreateDeliveryModeRequest,
  toUpdateDeliveryModeRequest,
} from "@/features/delivery-modes/mappers/deliveryModeMappers";
import type { DeliveryMode } from "@/features/delivery-modes/types/deliveryMode";
import {
  emptyDeliveryModeFormState,
  initialDeliveryModeFiltersState,
  numericDeliveryModeSortKeys,
  type DeliveryModeFormState,
  type DeliveryModeSortKey,
  type EditableDeliveryModeField,
} from "@/features/delivery-modes/types/deliveryModeForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  DeliveryModeSortKey,
  (left: DeliveryMode, right: DeliveryMode) => number
> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
};

export function useDeliveryModesPage() {
  const [deliveryModes, setDeliveryModes] = useState<DeliveryMode[]>([]);
  const [searchText, setSearchText] = useState(initialDeliveryModeFiltersState.searchText);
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
  } = useSelectedEntity<DeliveryMode, DeliveryModeFormState, number>({
    emptyFormState: emptyDeliveryModeFormState,
    getId: (item) => item.id,
    toFormState: toDeliveryModeFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredDeliveryModes,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<DeliveryMode, DeliveryModeSortKey>({
    compareMap: sortComparators,
    filterItem: (item) => item.name.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: deliveryModes,
    numericKeys: numericDeliveryModeSortKeys,
  });

  const loadDeliveryModes = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await deliveryModeApi.getAllDeliveryModes();
      setDeliveryModes(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading delivery modes:", error);
      setErrorMessage("Nie udalo sie pobrac trybow realizacji z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadDeliveryModes();
  }, [loadDeliveryModes]);

  const updateField = useCallback(
    <TField extends EditableDeliveryModeField>(
      field: TField,
      value: DeliveryModeFormState[TField]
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
    restoreFormState(deliveryModes);
  }, [deliveryModes, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getDeliveryModeValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => deliveryModeApi.createDeliveryMode(toCreateDeliveryModeRequest(formState))
          : async () => deliveryModeApi.updateDeliveryMode(toUpdateDeliveryModeRequest(formState)),
      errorMessage: "Nie udalo sie zapisac trybu realizacji.",
      getErrorMessage: (error) =>
        getDeliveryModesApiErrorMessage(error, "Nie udalo sie zapisac trybu realizacji."),
      logLabel: "saving delivery mode",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedDeliveryMode = saveResult.data;
      setValidationErrors({});
      setDeliveryModes((currentDeliveryModes) => {
        if (isCreatingNow) {
          return [savedDeliveryMode, ...currentDeliveryModes];
        }

        return currentDeliveryModes.map((deliveryMode) =>
          deliveryMode.id === savedDeliveryMode.id ? savedDeliveryMode : deliveryMode
        );
      });

      selectEntity(savedDeliveryMode);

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
      action: async () => deliveryModeApi.deleteDeliveryMode(formState.id!),
      errorMessage: "Nie udalo sie usunac trybu realizacji.",
      getErrorMessage: (error) =>
        getDeliveryModesApiErrorMessage(error, "Nie udalo sie usunac trybu realizacji."),
      logLabel: "deleting delivery mode",
    });

    if (wasDeleted) {
      await loadDeliveryModes();
    }
  }, [executeCrudAction, formState.id, loadDeliveryModes]);

  return {
    deliveryModes: filteredDeliveryModes,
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
    loadDeliveryModes,
    onSelectDeliveryMode: selectEntity,
    searchText,
    selectedDeliveryModeId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
