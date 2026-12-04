import { useCallback, useEffect, useMemo, useState } from "react";
import { categoryApi } from "@/features/categories/api/categoryApi";
import { courseDeliveryFormApi } from "@/features/course-delivery-forms/api/courseDeliveryFormApi";
import type { CourseDeliveryForm } from "@/features/course-delivery-forms/types/courseDeliveryForm";
import { subjectApi } from "@/features/subjects/api/subjectApi";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import type { SortDirection } from "@/hooks/useSortableList";
import type { Category } from "@/features/categories/types/category";
import type { Subject, SubjectListItem } from "@/features/subjects/types/subject";
import {
  createEmptySubjectDeliveryFormState,
  getSubjectsApiErrorMessage,
  getSubjectValidationResult,
  toSubjectFormState,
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
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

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
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [courseDeliveryForms, setCourseDeliveryForms] = useState<CourseDeliveryForm[]>([]);
  const [activeTab, setActiveTab] = useState<SubjectTab>("details");
  const [searchText, setSearchTextState] = useState(initialSubjectFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSubjectFiltersState.searchText);
  const [selectedCategoryIds, setSelectedCategoryIdsState] = useState<string[]>(
    initialSubjectFiltersState.selectedCategoryIds
  );
  const [sortKey, setSortKey] = useState<SubjectSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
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

    setErrorMessage(buildValidationMessage(remainingValidationMessages));
  }, [validationErrors]);

  const resetToFirstPage = useCallback((update: () => void) => {
    update();
    setPage(1);
  }, []);

  const setSearchText = useCallback((value: string) => {
    setSearchTextState(value);
  }, []);
  const setSelectedCategoryIds = useCallback(
    (values: string[]) => resetToFirstPage(() => setSelectedCategoryIdsState(values)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: SubjectSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" || numericSubjectSortKeys.includes(nextSortKey) ? "desc" : "asc"
      );
      return nextSortKey;
    });
    setPage(1);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchText]);

  const serverSearch = useMemo(() => toServerSearch(debouncedSearch), [debouncedSearch]);

  const loadSubjects = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await subjectApi.getSubjectList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        categoryIds: selectedCategoryIds,
        sortKey,
        sortDirection,
      });
      setSubjects(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading subjects:", error);
      setSubjects(emptyPagedResult<SubjectListItem>().items);
      setTotalCount(0);
      setErrorMessage("Nie udalo sie pobrac przedmiotow z API.");
    } finally {
      setIsLoading(false);
    }
  }, [page, selectedCategoryIds, serverSearch, sortDirection, sortKey]);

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
  }, [loadSubjects]);

  useEffect(() => {
    void loadReferenceData();
  }, [loadReferenceData]);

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

      return {
        ...current,
        deliveries,
        totalDurationHours: formatTotalDurationHours(deliveries),
      };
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
      action: isNewSubject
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

    if (isNewSubject) {
      setSortKey("id");
      setSortDirection("desc");
      setPage(1);
    }

    setSelectedSubject(savedSubject);
    selectEntity(savedSubject);
    await loadSubjects();
  }, [executeCrudActionWithResult, formState, loadSubjects, selectEntity]);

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
    filteredSubjects: subjects,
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
    page,
    removeDelivery,
    searchText,
    selectedCategoryIds,
    selectedSubject,
    selectedSubjectId: selectedId,
    setActiveTab,
    setPage,
    setSearchText,
    setSelectedCategoryIds,
    sortDirection,
    sortKey,
    successMessage,
    totalCount,
    updateDeliveryField,
    updateFormField,
    validationErrors,
  };
}
