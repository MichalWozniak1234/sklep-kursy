import { useCallback, useEffect, useState } from "react";
import { semesterApi } from "@/features/semesters/api/semesterApi";
import {
  getSemestersApiErrorMessage,
  getSemesterValidationResult,
  toCreateSemesterRequest,
  toSemesterFormState,
  toUpdateSemesterRequest,
} from "@/features/semesters/mappers/semesterMappers";
import type { Semester } from "@/features/semesters/types/semester";
import {
  emptySemesterFormState,
  initialSemesterFiltersState,
  numericSemesterSortKeys,
  type EditableSemesterField,
  type SemesterFormState,
  type SemesterSortKey,
} from "@/features/semesters/types/semesterForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const semesterSortComparators: Record<
  SemesterSortKey,
  (left: Semester, right: Semester) => number
> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
  type: (left, right) => left.type - right.type,
  academicYearStart: (left, right) => left.academicYearStart - right.academicYearStart,
  academicYearEnd: (left, right) => left.academicYearEnd - right.academicYearEnd,
  startDate: (left, right) => left.startDate.localeCompare(right.startDate),
  endDate: (left, right) => left.endDate.localeCompare(right.endDate),
  enrollmentStartAt: (left, right) =>
    (left.enrollmentStartAt ?? "").localeCompare(right.enrollmentStartAt ?? ""),
  enrollmentEndAt: (left, right) =>
    (left.enrollmentEndAt ?? "").localeCompare(right.enrollmentEndAt ?? ""),
};

export function useSemestersPage() {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [searchText, setSearchText] = useState(initialSemesterFiltersState.searchText);
  const [typeFilter, setTypeFilter] = useState(initialSemesterFiltersState.typeFilter);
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
  } = useSelectedEntity<Semester, SemesterFormState, number>({
    emptyFormState: emptySemesterFormState,
    getId: (semester) => semester.id,
    toFormState: toSemesterFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const filterSemester = useCallback(
    (semester: Semester) => {
      const normalizedSearchText = searchText.toLowerCase();
      const matchesText =
        !normalizedSearchText ||
        semester.name.toLowerCase().includes(normalizedSearchText) ||
        `${semester.academicYearStart}/${semester.academicYearEnd}`.includes(normalizedSearchText);
      const matchesType = !typeFilter || semester.type === Number(typeFilter);

      return matchesText && matchesType;
    },
    [searchText, typeFilter]
  );

  const {
    items: filteredSemesters,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<Semester, SemesterSortKey>({
    compareMap: semesterSortComparators,
    filterItem: filterSemester,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: semesters,
    numericKeys: numericSemesterSortKeys,
  });

  const loadSemesters = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await semesterApi.getAllSemesters();
      setSemesters(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading semesters:", error);
      setErrorMessage("Nie udało się pobrać semestrów z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadSemesters();
  }, [loadSemesters]);

  const updateField = useCallback(
    <TField extends EditableSemesterField>(
      field: TField,
      value: SemesterFormState[TField]
    ) => {
      setFormState((currentFormState) => {
        const nextFormState = {
          ...currentFormState,
          [field]: value,
        };
        if (Object.keys(validationErrors).length > 0) {
          const validationResult = getSemesterValidationResult(nextFormState);
          setValidationErrors(validationResult.fieldErrors);
          setErrorMessage(validationResult.message);
        }

        return nextFormState;
      });
    },
    [setFormState, validationErrors]
  );

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    restoreFormState(semesters);
  }, [restoreFormState, semesters]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSelectSemester = useCallback(
    (semester: Semester) => {
      setValidationErrors({});
      selectEntity(semester);
    },
    [selectEntity]
  );

  const handleSave = useCallback(async () => {
    const validationResult = getSemesterValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => semesterApi.createSemester(toCreateSemesterRequest(formState))
          : async () => semesterApi.updateSemester(toUpdateSemesterRequest(formState)),
      errorMessage: "Nie udało się zapisać semestru.",
      getErrorMessage: (error) =>
        getSemestersApiErrorMessage(error, "Nie udało się zapisać semestru."),
      logLabel: "saving semester",
      successMessage: "zapisano pomyślnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedSemester = saveResult.data;
      setValidationErrors({});
      setSemesters((currentSemesters) => {
        if (isCreatingNow) {
          return [savedSemester, ...currentSemesters];
        }

        return currentSemesters.map((semester) =>
          semester.id === savedSemester.id ? savedSemester : semester
        );
      });
      selectEntity(savedSemester);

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

    const confirmed = window.confirm("Czy na pewno chcesz usunąć ten semestr?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => semesterApi.deleteSemester(formState.id!),
      errorMessage: "Nie udało się usunąć semestru.",
      getErrorMessage: (error) =>
        getSemestersApiErrorMessage(error, "Nie udało się usunąć semestru."),
      logLabel: "deleting semester",
    });

    if (wasDeleted) {
      await loadSemesters();
    }
  }, [executeCrudAction, formState.id, loadSemesters]);

  return {
    errorMessage,
    successMessage,
    filteredSemesters,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    loadSemesters,
    onSelectSemester: handleSelectSemester,
    searchText,
    selectedSemesterId: selectedId,
    setSearchText,
    setTypeFilter,
    sortDirection,
    sortKey,
    tableResetToFirstPageKey,
    typeFilter,
    updateField,
    validationErrors,
  };
}
