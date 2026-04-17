import { useCallback, useEffect, useState } from "react";
import { categoryApi } from "@/features/categories/api/categoryApi";
import { subjectApi } from "@/features/subjects/api/subjectApi";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";
import type { Category } from "@/features/categories/types/category";
import type { Subject } from "@/features/subjects/types/subject";
import {
  emptySubjectFormState,
  initialSubjectFiltersState,
  numericSubjectSortKeys,
  type SubjectFormState,
  type SubjectSortKey,
  type SubjectTab,
  type EditableSubjectField,
} from "@/features/subjects/types/subjectForm";
import {
  getSubjectValidationResult,
  toSubjectFormState,
  toCreateSubjectRequest,
  toUpdateSubjectRequest,
} from "@/features/subjects/mappers/subjectMappers";

const subjectSortComparators: Record<SubjectSortKey, (left: Subject, right: Subject) => number> = {
  id: (left, right) => left.id - right.id,
  code: (left, right) => left.code.localeCompare(right.code),
  title: (left, right) => left.title.localeCompare(right.title),
  categoryName: (left, right) => left.categoryName.localeCompare(right.categoryName),
  isPromoted: (left, right) => Number(left.isPromoted) - Number(right.isPromoted),
  courseCount: (left, right) => left.courseCount - right.courseCount,
  activeCourseCount: (left, right) => left.activeCourseCount - right.activeCourseCount,
};

export function useSubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<SubjectTab>("details");
  const [searchText, setSearchText] = useState(initialSubjectFiltersState.searchText);
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    initialSubjectFiltersState.selectedCategoryId
  );
  const [promotionFilter, setPromotionFilter] = useState(
    initialSubjectFiltersState.promotionFilter
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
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
  } = useSelectedEntity<Subject, SubjectFormState, number>({
    emptyFormState: emptySubjectFormState,
    getId: (subject) => subject.id,
    toFormState: toSubjectFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage, setSuccessMessage);

  const filterSubject = useCallback(
    (subject: Subject) => {
      const haystack = [
        subject.code,
        subject.title,
        subject.description,
        subject.categoryName,
        subject.isPromoted ? "promowany" : "standardowy",
      ]
        .join(" ")
        .toLowerCase();

      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesCategory =
        !selectedCategoryId || subject.categoryId === Number(selectedCategoryId);
      const matchesPromotion =
        !promotionFilter || subject.isPromoted === (promotionFilter === "true");

      return matchesText && matchesCategory && matchesPromotion;
    },
    [promotionFilter, searchText, selectedCategoryId]
  );

  const {
    items: filteredSubjects,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<Subject, SubjectSortKey>({
    compareMap: subjectSortComparators,
    filterItem: filterSubject,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: subjects,
    numericKeys: numericSubjectSortKeys,
  });

  const loadSubjects = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await subjectApi.getAllSubjects();
      setSubjects(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading subjects:", error);
      setErrorMessage("Nie udalo sie pobrac przedmiotow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  const loadReferenceData = useCallback(async () => {
    try {
      const data = await categoryApi.getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("Error while loading categories:", error);
      setErrorMessage("Nie udalo sie pobrac kategorii z API.");
    }
  }, []);

  useEffect(() => {
    void loadSubjects();
    void loadReferenceData();
  }, [loadReferenceData, loadSubjects]);

  const updateFormField = useCallback(
    (field: EditableSubjectField, value: string) => {
      setFormState((currentFormState) => {
        const nextFormState = {
          ...currentFormState,
          [field]: value,
        };

        if (Object.keys(validationErrors).length > 0) {
          const validationResult = getSubjectValidationResult(nextFormState);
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
    restoreFormState(subjects);
  }, [restoreFormState, subjects]);

  const handleCreate = useCallback(() => {
    setActiveTab("details");
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getSubjectValidationResult(formState);
    const createdSubjectSnapshot = formState.id === null
      ? {
          code: formState.code.trim().toLowerCase(),
          title: formState.title.trim().toLowerCase(),
          description: formState.description.trim(),
          isPromoted: formState.isPromoted === "true",
          categoryId: Number(formState.categoryId),
        }
      : null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      setActiveTab("details");
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => subjectApi.createSubject(toCreateSubjectRequest(formState))
          : async () => subjectApi.updateSubject(toUpdateSubjectRequest(formState)),
      errorMessage: "Nie udalo sie zapisac przedmiotu.",
      logLabel: "saving subject",
      successMessage: "zapisano pomyslnie",
    });

    if (wasSaved) {
      setValidationErrors({});
      const loadedSubjects = await loadSubjects();

      if (createdSubjectSnapshot) {
        const createdSubject = loadedSubjects.find(
          (subject) =>
            subject.code.trim().toLowerCase() === createdSubjectSnapshot.code &&
            subject.title.trim().toLowerCase() === createdSubjectSnapshot.title &&
            subject.description.trim() === createdSubjectSnapshot.description &&
            subject.isPromoted === createdSubjectSnapshot.isPromoted &&
            subject.categoryId === createdSubjectSnapshot.categoryId
        );

        if (createdSubject) {
          setActiveTab("details");
          selectEntity(createdSubject);
        }
      }
    }
  }, [executeCrudAction, formState, loadSubjects, selectEntity]);

  const handleSelectSubject = useCallback(
    (subject: Subject) => {
      setActiveTab("details");
      setValidationErrors({});
      selectEntity(subject);
    },
    [selectEntity]
  );

  const selectedSubject = subjects.find((subject) => subject.id === selectedId) ?? null;

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac ten przedmiot?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => subjectApi.deleteSubject(formState.id!),
      errorMessage: "Nie udalo sie usunac przedmiotu.",
      logLabel: "deleting subject",
    });

    if (wasDeleted) {
      await loadSubjects();
    }
  }, [executeCrudAction, formState.id, loadSubjects]);

  return {
    activeTab,
    categories,
    errorMessage,
    filteredSubjects,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    loadSubjects,
    onSelectSubject: handleSelectSubject,
    promotionFilter,
    searchText,
    selectedCategoryId,
    selectedSubject,
    selectedSubjectId: selectedId,
    setActiveTab,
    setPromotionFilter,
    setSearchText,
    setSelectedCategoryId,
    sortDirection,
    sortKey,
    successMessage,
    updateFormField,
    validationErrors,
  };
}
