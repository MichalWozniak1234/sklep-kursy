import { useCallback, useEffect, useState } from "react";
import { courseDeliveryFormApi } from "@/features/course-delivery-forms/api/courseDeliveryFormApi";
import {
  getCourseDeliveryFormValidationResult,
  toCourseDeliveryFormFormState,
  toCreateCourseDeliveryFormRequest,
  toUpdateCourseDeliveryFormRequest,
} from "@/features/course-delivery-forms/mappers/courseDeliveryFormMappers";
import type { CourseDeliveryForm } from "@/features/course-delivery-forms/types/courseDeliveryForm";
import {
  emptyCourseDeliveryFormFormState,
  initialCourseDeliveryFormFiltersState,
  numericCourseDeliveryFormSortKeys,
  type CourseDeliveryFormFormState,
  type CourseDeliveryFormSortKey,
  type EditableCourseDeliveryFormField,
} from "@/features/course-delivery-forms/types/courseDeliveryFormForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<
  CourseDeliveryFormSortKey,
  (left: CourseDeliveryForm, right: CourseDeliveryForm) => number
> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
  hourlyRate: (left, right) => left.hourlyRate - right.hourlyRate,
};

export function useCourseDeliveryFormsPage() {
  const [courseDeliveryForms, setCourseDeliveryForms] = useState<CourseDeliveryForm[]>([]);
  const [searchText, setSearchText] = useState(initialCourseDeliveryFormFiltersState.searchText);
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
  } = useSelectedEntity<CourseDeliveryForm, CourseDeliveryFormFormState, number>({
    emptyFormState: emptyCourseDeliveryFormFormState,
    getId: (item) => item.id,
    toFormState: toCourseDeliveryFormFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage, setSuccessMessage);

  const {
    items: filteredCourseDeliveryForms,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<CourseDeliveryForm, CourseDeliveryFormSortKey>({
    compareMap: sortComparators,
    filterItem: (item) => item.name.toLowerCase().includes(searchText.toLowerCase()),
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: courseDeliveryForms,
    numericKeys: numericCourseDeliveryFormSortKeys,
  });

  const loadCourseDeliveryForms = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await courseDeliveryFormApi.getAllCourseDeliveryForms();
      setCourseDeliveryForms(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading course delivery forms:", error);
      setErrorMessage("Nie udalo sie pobrac form realizacji z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadCourseDeliveryForms();
  }, [loadCourseDeliveryForms]);

  const updateField = useCallback(
    <TField extends EditableCourseDeliveryFormField>(
      field: TField,
      value: CourseDeliveryFormFormState[TField]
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
    restoreFormState(courseDeliveryForms);
  }, [courseDeliveryForms, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getCourseDeliveryFormValidationResult(formState);

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => courseDeliveryFormApi.createCourseDeliveryForm(
              toCreateCourseDeliveryFormRequest(formState)
            )
          : async () => courseDeliveryFormApi.updateCourseDeliveryForm(
              toUpdateCourseDeliveryFormRequest(formState)
            ),
      errorMessage: "Nie udalo sie zapisac formy realizacji.",
      logLabel: "saving course delivery form",
      successMessage: "zapisano pomyslnie",
    });

    if (wasSaved) {
      setValidationErrors({});
      await loadCourseDeliveryForms();
    }
  }, [executeCrudAction, formState, loadCourseDeliveryForms]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => courseDeliveryFormApi.deleteCourseDeliveryForm(formState.id!),
      errorMessage: "Nie udalo sie usunac formy realizacji.",
      logLabel: "deleting course delivery form",
    });

    if (wasDeleted) {
      await loadCourseDeliveryForms();
    }
  }, [executeCrudAction, formState.id, loadCourseDeliveryForms]);

  return {
    courseDeliveryForms: filteredCourseDeliveryForms,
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
    loadCourseDeliveryForms,
    onSelectCourseDeliveryForm: selectEntity,
    searchText,
    selectedCourseDeliveryFormId: selectedId,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    updateField,
    validationErrors,
  };
}
