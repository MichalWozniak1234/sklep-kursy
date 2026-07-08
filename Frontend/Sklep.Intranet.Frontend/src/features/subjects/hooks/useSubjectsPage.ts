import { useCallback, useEffect, useState } from "react";
import { categoryApi } from "@/features/categories/api/categoryApi";
import { courseDeliveryFormApi } from "@/features/course-delivery-forms/api/courseDeliveryFormApi";
import type { CourseDeliveryForm } from "@/features/course-delivery-forms/types/courseDeliveryForm";
import { subjectApi } from "@/features/subjects/api/subjectApi";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";
import type { Category } from "@/features/categories/types/category";
import type { Subject, SubjectListItem } from "@/features/subjects/types/subject";
import {
  createEmptySubjectDeliveryFormState,
  getSubjectsApiErrorMessage,
  getSubjectValidationResult,
  toSubjectFormState,
  toSubjectListItem,
  toCreateSubjectRequest,
  toUpdateSubjectRequest,
} from "@/features/subjects/mappers/subjectMappers";
import {
  formatPlanLessonHours,
  planLessonHoursToStorageMinutes,
} from "@/utils/lessonHours";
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

const subjectSortComparators: Record<
  SubjectSortKey,
  (left: SubjectListItem, right: SubjectListItem) => number
> = {
  id: (left, right) => left.id - right.id,
  code: (left, right) => left.code.localeCompare(right.code),
  title: (left, right) => left.title.localeCompare(right.title),
  categoryName: (left, right) => left.categoryName.localeCompare(right.categoryName),
  courseCount: (left, right) => left.courseCount - right.courseCount,
  activeCourseCount: (left, right) => left.activeCourseCount - right.activeCourseCount,
};

function formatTotalDurationHours(deliveries: SubjectFormState["deliveries"]) {
  const totalMinutes = deliveries.reduce((acc, delivery) => {
    const normalized = delivery.durationHours.replace(",", ".").trim();
    const parsed = Number(normalized);
    if (Number.isNaN(parsed) || parsed <= 0) {
      return acc;
    }

    return acc + planLessonHoursToStorageMinutes(parsed);
  }, 0);

  return formatPlanLessonHours(totalMinutes);
}

export function useSubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectListItem[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [courseDeliveryForms, setCourseDeliveryForms] = useState<CourseDeliveryForm[]>([]);
  const [activeTab, setActiveTab] = useState<SubjectTab>("details");
  const [searchText, setSearchText] = useState(initialSubjectFiltersState.searchText);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
    initialSubjectFiltersState.selectedCategoryIds
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const {
    formState,
    isCreating,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<Subject, SubjectFormState, number>({
    emptyFormState: emptySubjectFormState,
    getId: (subject) => subject.id,
    toFormState: toSubjectFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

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

    const remainingValidationMessages = Object.entries(validationErrors)
      .filter(([key]) => key !== "deliveries")
      .map(([, message]) => message);

    setValidationErrors((currentErrors) => {
      const nextErrors = { ...currentErrors };
      delete nextErrors.deliveries;
      return nextErrors;
    });

    setErrorMessage(
      buildValidationMessage(remainingValidationMessages)
    );
  }, [validationErrors]);

  const filterSubject = useCallback(
    (subject: SubjectListItem) => {
      const haystack = [
        subject.code,
        subject.title,
        subject.categoryName,
      ]
        .join(" ")
        .toLowerCase();

      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesCategory =
        selectedCategoryIds.length === 0 ||
        selectedCategoryIds.includes(String(subject.categoryId));
      return matchesText && matchesCategory;
    },
    [searchText, selectedCategoryIds]
  );

  const {
    items: filteredSubjects,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<SubjectListItem, SubjectSortKey>({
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
      const data = await subjectApi.getSubjectList();
      setSubjects(data);
      return data;
    } catch (error) {
      console.error("Error while loading subjects:", error);
      setErrorMessage("Nie udalo sie pobrac przedmiotow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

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
    (
      index: number,
      field: "courseDeliveryFormId" | "durationHours" | "requiresComputerRoom",
      value: string | boolean
    ) => {
      setFormState((current) => {
        const deliveries = current.deliveries.map((delivery, currentIndex) =>
          currentIndex === index
            ? {
                ...delivery,
                [field]: value,
                ...(field === "courseDeliveryFormId" && typeof value === "string"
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
    if (selectedSubject) {
      selectEntity(selectedSubject);
      return;
    }

    resetSelection();
  }, [resetSelection, selectEntity, selectedSubject]);

  const handleCreate = useCallback(() => {
    setActiveTab("details");
    setValidationErrors({});
    setSelectedSubject(null);
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getSubjectValidationResult(formState);
    const isNewSubject = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      const hasOnlyDeliveriesError =
        Boolean(validationResult.fieldErrors.deliveries) &&
        Object.keys(validationResult.fieldErrors).every((key) => key === "deliveries");

      setActiveTab(hasOnlyDeliveriesError ? "organization" : "details");
      return;
    }

    const { data: savedSubject, wasSuccessful } = await executeCrudActionWithResult({
      action:
        isNewSubject
          ? async () => subjectApi.createSubject(toCreateSubjectRequest(formState))
          : async () => subjectApi.updateSubject(toUpdateSubjectRequest(formState)),
      errorMessage: "Nie udalo sie zapisac przedmiotu.",
      getErrorMessage: (error) =>
        getSubjectsApiErrorMessage(error, "Nie udalo sie zapisac przedmiotu."),
      logLabel: "saving subject",
      successMessage: "zapisano pomyslnie",
    });

    if (!wasSuccessful || !savedSubject) {
      return;
    }

    setValidationErrors({});
    setSubjects((currentSubjects) =>
      isNewSubject
        ? [
            toSubjectListItem(savedSubject),
            ...currentSubjects.filter((subject) => subject.id !== savedSubject.id),
          ]
        : currentSubjects.map((subject) =>
            subject.id === savedSubject.id ? toSubjectListItem(savedSubject) : subject
          )
    );

    if (isNewSubject) {
      setSort("id", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
    }

    setSelectedSubject(savedSubject);
    selectEntity(savedSubject);
  }, [executeCrudActionWithResult, formState, selectEntity, setSort]);

  const handleSelectSubject = useCallback(
    async (subject: SubjectListItem) => {
      setActiveTab("details");
      setValidationErrors({});
      setErrorMessage("");

      try {
        const subjectDetails = await subjectApi.getSubjectFormById(subject.id);
        setSelectedSubject(subjectDetails);
        selectEntity(subjectDetails);
      } catch (error) {
        console.error("Error while loading subject details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow przedmiotu z API.");
      }
    },
    [selectEntity]
  );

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
      setSelectedSubject(null);
      resetSelection();
      await loadSubjects();
    }
  }, [executeCrudAction, formState.id, loadSubjects, resetSelection]);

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
    selectedCategoryIds,
    selectedSubject,
    selectedSubjectId: selectedId,
    setActiveTab,
    setSearchText,
    setSelectedCategoryIds,
    sortDirection,
    sortKey,
    tableResetToFirstPageKey,
    successMessage,
    updateDeliveryField,
    updateFormField,
    validationErrors,
  };
}
