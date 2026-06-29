import { useCallback, useEffect, useState } from "react";
import { facultyApi } from "@/features/faculties/api/facultyApi";
import {
  getFacultyValidationResult,
  getFacultysApiErrorMessage,
  toFacultyFormState,
  toCreateFacultyRequest,
  toUpdateFacultyRequest,
} from "@/features/faculties/mappers/facultyMappers";
import type { Faculty } from "@/features/faculties/types/faculty";
import {
  emptyFacultyFormState,
  initialFacultyFiltersState,
  numericFacultySortKeys,
  type FacultyFormState,
  type FacultySortKey,
  type EditableFacultyField,
} from "@/features/faculties/types/facultyForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  FacultySortKey,
  (left: Faculty, right: Faculty) => number
> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
};

export function useFacultiesPage() {
  const [faculties, setFacultys] = useState<Faculty[]>([]);
  const [searchText, setSearchText] = useState(initialFacultyFiltersState.searchText);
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
  } = useSelectedEntity<Faculty, FacultyFormState, number>({
    emptyFormState: emptyFacultyFormState,
    getId: (item) => item.id,
    toFormState: toFacultyFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredFacultys,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<Faculty, FacultySortKey>({
    compareMap: sortComparators,
    filterItem: (item) => item.name.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: faculties,
    numericKeys: numericFacultySortKeys,
  });

  const loadFacultys = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await facultyApi.getAllFaculties();
      setFacultys(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading delivery modes:", error);
      setErrorMessage("Nie udalo sie pobrac wydziały z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadFacultys();
  }, [loadFacultys]);

  const updateField = useCallback(
    <TField extends EditableFacultyField>(
      field: TField,
      value: FacultyFormState[TField]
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
    restoreFormState(faculties);
  }, [faculties, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getFacultyValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => facultyApi.createFaculty(toCreateFacultyRequest(formState))
          : async () => facultyApi.updateFaculty(toUpdateFacultyRequest(formState)),
      errorMessage: "Nie udalo sie zapisac wydziału.",
      getErrorMessage: (error) =>
        getFacultysApiErrorMessage(error, "Nie udalo sie zapisac wydziału."),
      logLabel: "saving delivery mode",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedFaculty = saveResult.data;
      setValidationErrors({});
      setFacultys((currentFacultys) => {
        if (isCreatingNow) {
          return [savedFaculty, ...currentFacultys];
        }

        return currentFacultys.map((faculty) =>
          faculty.id === savedFaculty.id ? savedFaculty : faculty
        );
      });

      selectEntity(savedFaculty);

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
      action: async () => facultyApi.deleteFaculty(formState.id!),
      errorMessage: "Nie udalo sie usunac wydziału.",
      getErrorMessage: (error) =>
        getFacultysApiErrorMessage(error, "Nie udalo sie usunac wydziału."),
      logLabel: "deleting delivery mode",
    });

    if (wasDeleted) {
      await loadFacultys();
    }
  }, [executeCrudAction, formState.id, loadFacultys]);

  return {
    faculties: filteredFacultys,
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
    loadFacultys,
    onSelectFaculty: selectEntity,
    searchText,
    selectedFacultyId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
