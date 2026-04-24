import { useCallback, useEffect, useState } from "react";
import { categoryApi } from "@/features/categories/api/categoryApi";
import { courseDeliveryFormApi } from "@/features/course-delivery-forms/api/courseDeliveryFormApi";
import type { CourseDeliveryForm } from "@/features/course-delivery-forms/types/courseDeliveryForm";
import { subjectApi } from "@/features/subjects/api/subjectApi";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";
import type { Category } from "@/features/categories/types/category";
import type { Subject } from "@/features/subjects/types/subject";
import {
  createEmptySubjectDeliveryFormState,
  getSubjectsApiErrorMessage,
  getSubjectValidationResult,
  toSubjectFormState,
  toCreateSubjectRequest,
  toUpdateSubjectRequest,
} from "@/features/subjects/mappers/subjectMappers";
import { buildValidationMessage } from "@/utils/validation";
import {
  emptySubjectFormState,
  initialSubjectFiltersState,
  numericSubjectSortKeys,
  type SubjectFormState,
  type SubjectSortKey,
  type SubjectTab,
  type EditableSubjectField,
} from "@/features/subjects/types/subjectForm";

const subjectSortComparators: Record<SubjectSortKey, (left: Subject, right: Subject) => number> = {
  id: (left, right) => left.id - right.id,
  code: (left, right) => left.code.localeCompare(right.code),
  title: (left, right) => left.title.localeCompare(right.title),
  categoryName: (left, right) => left.categoryName.localeCompare(right.categoryName),
  courseCount: (left, right) => left.courseCount - right.courseCount,
  activeCourseCount: (left, right) => left.activeCourseCount - right.activeCourseCount,
};

const validationSummaryLabels: Record<string, string> = {
  code: "Kod",
  title: "Nazwa",
  categoryId: "Kategoria",
  deliveries: "Formy realizacji",
};

function formatTotalDurationHours(deliveries: SubjectFormState["deliveries"]) {
  const totalMinutes = deliveries.reduce((acc, delivery) => {
    const normalized = delivery.durationHours.replace(",", ".").trim();
    const parsed = Number(normalized);
    if (Number.isNaN(parsed) || parsed <= 0) {
      return acc;
    }

    return acc + Math.round(parsed * 60);
  }, 0);

  const totalHours = totalMinutes / 60;
  return Number.isInteger(totalHours) ? totalHours.toString() : totalHours.toFixed(2);
}

export function useSubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [courseDeliveryForms, setCourseDeliveryForms] = useState<CourseDeliveryForm[]>([]);
  const [activeTab, setActiveTab] = useState<SubjectTab>("details");
  const [searchText, setSearchText] = useState(initialSubjectFiltersState.searchText);
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    initialSubjectFiltersState.selectedCategoryId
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

  const refreshValidationState = useCallback(
    (nextFormState: SubjectFormState) => {
      if (Object.keys(validationErrors).length === 0) {
        return;
      }

      const validationResult = getSubjectValidationResult(nextFormState);
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
    },
    [validationErrors]
  );

  const clearDeliveriesValidationState = useCallback(() => {
    if (!validationErrors.deliveries) {
      return;
    }

    const remainingValidationKeys = Object.keys(validationErrors).filter((key) => key !== "deliveries");

    setValidationErrors((currentErrors) => {
      const nextErrors = { ...currentErrors };
      delete nextErrors.deliveries;
      return nextErrors;
    });

    setErrorMessage(
      buildValidationMessage(
        remainingValidationKeys.map((key) => validationSummaryLabels[key] ?? key)
      )
    );
  }, [validationErrors]);

  const filterSubject = useCallback(
    (subject: Subject) => {
      const haystack = [
        subject.code,
        subject.title,
        subject.description,
        subject.categoryName,
      ]
        .join(" ")
        .toLowerCase();

      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesCategory =
        !selectedCategoryId || subject.categoryId === Number(selectedCategoryId);
      return matchesText && matchesCategory;
    },
    [searchText, selectedCategoryId]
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
    const [categoriesResult, deliveryFormsResult] = await Promise.allSettled([
      categoryApi.getAllCategories(),
      courseDeliveryFormApi.getAllCourseDeliveryForms(),
    ]);

    if (categoriesResult.status === "fulfilled") {
      setCategories(categoriesResult.value);
    }

    if (deliveryFormsResult.status === "fulfilled") {
      setCourseDeliveryForms(deliveryFormsResult.value);
    }

    if (categoriesResult.status === "rejected" || deliveryFormsResult.status === "rejected") {
      setErrorMessage("Nie udalo sie pobrac wszystkich danych pomocniczych.");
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

        refreshValidationState(nextFormState);

        return nextFormState;
      });
    },
    [refreshValidationState, setFormState]
  );

  const addDelivery = useCallback(() => {
    clearDeliveriesValidationState();

    setFormState((current) => {
      const deliveries = [
        ...current.deliveries,
        createEmptySubjectDeliveryFormState(current.deliveries.length + 1),
      ];

      const nextFormState = {
        ...current,
        deliveries,
        totalDurationHours: formatTotalDurationHours(deliveries),
      };

      return nextFormState;
    });
  }, [clearDeliveriesValidationState, setFormState]);

  const removeDelivery = useCallback(
    (index: number) => {
      setFormState((current) => {
        const deliveries = current.deliveries
          .filter((_, currentIndex) => currentIndex !== index)
          .map((delivery, currentIndex) => ({
            ...delivery,
            sortOrder: currentIndex + 1,
          }));

        const nextFormState = {
          ...current,
          deliveries,
          totalDurationHours: formatTotalDurationHours(deliveries),
        };

        refreshValidationState(nextFormState);
        return nextFormState;
      });
    },
    [refreshValidationState, setFormState]
  );

  const updateDeliveryField = useCallback(
    (index: number, field: "courseDeliveryFormId" | "durationHours", value: string) => {
      setFormState((current) => {
        const deliveries = current.deliveries.map((delivery, currentIndex) =>
          currentIndex === index
            ? {
                ...delivery,
                [field]: value,
                ...(field === "courseDeliveryFormId"
                  ? {
                      courseDeliveryFormName:
                        courseDeliveryForms.find((form) => String(form.id) === value)?.name ?? "",
                    }
                  : null),
              }
            : delivery
        );

        const nextFormState = {
          ...current,
          deliveries,
          totalDurationHours: formatTotalDurationHours(deliveries),
        };

        refreshValidationState(nextFormState);
        return nextFormState;
      });
    },
    [courseDeliveryForms, refreshValidationState, setFormState]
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
    const createdSubjectSnapshot =
      formState.id === null
        ? {
            code: formState.code.trim().toLowerCase(),
            title: formState.title.trim().toLowerCase(),
            description: formState.description.trim(),
            categoryId: Number(formState.categoryId),
          }
        : null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      setActiveTab(validationResult.fieldErrors.deliveries ? "organization" : "details");
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => subjectApi.createSubject(toCreateSubjectRequest(formState))
          : async () => subjectApi.updateSubject(toUpdateSubjectRequest(formState)),
      errorMessage: "Nie udalo sie zapisac przedmiotu.",
      getErrorMessage: (error) =>
        getSubjectsApiErrorMessage(error, "Nie udalo sie zapisac przedmiotu."),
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
      getErrorMessage: (error) =>
        getSubjectsApiErrorMessage(error, "Nie udalo sie usunac przedmiotu."),
      logLabel: "deleting subject",
    });

    if (wasDeleted) {
      await loadSubjects();
    }
  }, [executeCrudAction, formState.id, loadSubjects]);

  return {
    activeTab,
    addDelivery,
    categories,
    courseDeliveryForms,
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
    removeDelivery,
    searchText,
    selectedCategoryId,
    selectedSubject,
    selectedSubjectId: selectedId,
    setActiveTab,
    setSearchText,
    setSelectedCategoryId,
    sortDirection,
    sortKey,
    successMessage,
    updateDeliveryField,
    updateFormField,
    validationErrors,
  };
}
