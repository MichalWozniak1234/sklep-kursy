import { useCallback, useEffect, useState } from "react";
import { departmentApi } from "@/features/departments/api/departmentApi";
import {
  getDepartmentValidationResult,
  getDepartmentsApiErrorMessage,
  toCreateDepartmentRequest,
  toDepartmentFormState,
  toUpdateDepartmentRequest,
} from "@/features/departments/mappers/departmentMappers";
import type { Department } from "@/features/departments/types/department";
import {
  emptyDepartmentFormState,
  initialDepartmentFiltersState,
  numericDepartmentSortKeys,
  type DepartmentFormState,
  type DepartmentSortKey,
} from "@/features/departments/types/departmentForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<DepartmentSortKey, (left: Department, right: Department) => number> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
  code: (left, right) => left.code.localeCompare(right.code),
};

export function useDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [searchText, setSearchText] = useState(initialDepartmentFiltersState.searchText);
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
  } = useSelectedEntity<Department, DepartmentFormState, number>({
    emptyFormState: emptyDepartmentFormState,
    getId: (item) => item.id,
    toFormState: toDepartmentFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredDepartments,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<Department, DepartmentSortKey>({
    compareMap: sortComparators,
    filterItem: (item) =>
      item.name.toLowerCase().includes(searchText.toLowerCase()) ||
      item.code.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: departments,
    numericKeys: numericDepartmentSortKeys,
  });

  const loadDepartments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await departmentApi.getAllDepartments();
      setDepartments(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading departments:", error);
      setErrorMessage("Nie udalo sie pobrac dzialow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  const updateField = useCallback(
    (field: "name" | "code", value: string) => {
      setFormState((current) => ({ ...current, [field]: value }));
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    restoreFormState(departments);
  }, [departments, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getDepartmentValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => departmentApi.createDepartment(toCreateDepartmentRequest(formState))
          : async () => departmentApi.updateDepartment(toUpdateDepartmentRequest(formState)),
      errorMessage: "Nie udalo sie zapisac dzialu.",
      getErrorMessage: (error) =>
        getDepartmentsApiErrorMessage(error, "Nie udalo sie zapisac dzialu."),
      logLabel: "saving department",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const saved = saveResult.data;
      setValidationErrors({});
      setDepartments((current) =>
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
      action: async () => departmentApi.deleteDepartment(formState.id!),
      errorMessage: "Nie udalo sie usunac dzialu.",
      getErrorMessage: (error) =>
        getDepartmentsApiErrorMessage(error, "Nie udalo sie usunac dzialu."),
      logLabel: "deleting department",
    });

    if (wasDeleted) {
      await loadDepartments();
    }
  }, [executeCrudAction, formState.id, loadDepartments]);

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
    departments: filteredDepartments,
    loadDepartments,
    onSelectDepartment: selectEntity,
    searchText,
    selectedDepartmentId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
