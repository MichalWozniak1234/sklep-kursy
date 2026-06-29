import { useCallback, useEffect, useState } from "react";
import { studyLanguageApi } from "@/features/study-languages/api/studyLanguageApi";
import {
  getStudyLanguageValidationResult,
  getStudyLanguagesApiErrorMessage,
  toStudyLanguageFormState,
  toCreateStudyLanguageRequest,
  toUpdateStudyLanguageRequest,
} from "@/features/study-languages/mappers/studyLanguageMappers";
import type { StudyLanguage } from "@/features/study-languages/types/studyLanguage";
import {
  emptyStudyLanguageFormState,
  initialStudyLanguageFiltersState,
  numericStudyLanguageSortKeys,
  type StudyLanguageFormState,
  type StudyLanguageSortKey,
  type EditableStudyLanguageField,
} from "@/features/study-languages/types/studyLanguageForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  StudyLanguageSortKey,
  (left: StudyLanguage, right: StudyLanguage) => number
> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
};

export function useStudyLanguagesPage() {
  const [studyLanguages, setStudyLanguages] = useState<StudyLanguage[]>([]);
  const [searchText, setSearchText] = useState(initialStudyLanguageFiltersState.searchText);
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
  } = useSelectedEntity<StudyLanguage, StudyLanguageFormState, number>({
    emptyFormState: emptyStudyLanguageFormState,
    getId: (item) => item.id,
    toFormState: toStudyLanguageFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const {
    items: filteredStudyLanguages,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<StudyLanguage, StudyLanguageSortKey>({
    compareMap: sortComparators,
    filterItem: (item) => item.name.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: studyLanguages,
    numericKeys: numericStudyLanguageSortKeys,
  });

  const loadStudyLanguages = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await studyLanguageApi.getAllStudyLanguages();
      setStudyLanguages(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading delivery modes:", error);
      setErrorMessage("Nie udalo sie pobrac języki z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadStudyLanguages();
  }, [loadStudyLanguages]);

  const updateField = useCallback(
    <TField extends EditableStudyLanguageField>(
      field: TField,
      value: StudyLanguageFormState[TField]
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
    restoreFormState(studyLanguages);
  }, [studyLanguages, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getStudyLanguageValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => studyLanguageApi.createStudyLanguage(toCreateStudyLanguageRequest(formState))
          : async () => studyLanguageApi.updateStudyLanguage(toUpdateStudyLanguageRequest(formState)),
      errorMessage: "Nie udalo sie zapisac języka.",
      getErrorMessage: (error) =>
        getStudyLanguagesApiErrorMessage(error, "Nie udalo sie zapisac języka."),
      logLabel: "saving delivery mode",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedStudyLanguage = saveResult.data;
      setValidationErrors({});
      setStudyLanguages((currentStudyLanguages) => {
        if (isCreatingNow) {
          return [savedStudyLanguage, ...currentStudyLanguages];
        }

        return currentStudyLanguages.map((studyLanguage) =>
          studyLanguage.id === savedStudyLanguage.id ? savedStudyLanguage : studyLanguage
        );
      });

      selectEntity(savedStudyLanguage);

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
      action: async () => studyLanguageApi.deleteStudyLanguage(formState.id!),
      errorMessage: "Nie udalo sie usunac języka.",
      getErrorMessage: (error) =>
        getStudyLanguagesApiErrorMessage(error, "Nie udalo sie usunac języka."),
      logLabel: "deleting delivery mode",
    });

    if (wasDeleted) {
      await loadStudyLanguages();
    }
  }, [executeCrudAction, formState.id, loadStudyLanguages]);

  return {
    studyLanguages: filteredStudyLanguages,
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
    loadStudyLanguages,
    onSelectStudyLanguage: selectEntity,
    searchText,
    selectedStudyLanguageId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
