import { useCallback, useEffect, useState } from "react";
import { categoryApi } from "@/features/categories/api/categoryApi";
import { courseApi } from "@/features/courses/api/courseApi";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";
import type { Category } from "@/features/categories/types/category";
import type { Course } from "@/features/courses/types/course";
import {
  emptyCourseFormState,
  initialCourseFiltersState,
  numericCourseSortKeys,
  type CourseFormState,
  type CourseSortKey,
  type CourseTab,
  type EditableCourseField,
} from "@/features/courses/types/courseForm";
import {
  getCourseValidationResult,
  toCourseFormState,
  toCreateCourseRequest,
  toUpdateCourseRequest,
} from "@/features/courses/mappers/courseMappers";

const courseSortComparators: Record<CourseSortKey, (left: Course, right: Course) => number> = {
  id: (left, right) => left.id - right.id,
  code: (left, right) => left.code.localeCompare(right.code),
  title: (left, right) => left.title.localeCompare(right.title),
  categoryName: (left, right) => left.categoryName.localeCompare(right.categoryName),
  isPromoted: (left, right) => Number(left.isPromoted) - Number(right.isPromoted),
  editionCount: (left, right) => left.editionCount - right.editionCount,
  activeEditionCount: (left, right) =>
    left.activeEditionCount - right.activeEditionCount,
};

export function useCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<CourseTab>("details");
  const [searchText, setSearchText] = useState(initialCourseFiltersState.searchText);
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    initialCourseFiltersState.selectedCategoryId
  );
  const [promotionFilter, setPromotionFilter] = useState(
    initialCourseFiltersState.promotionFilter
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
  } = useSelectedEntity<Course, CourseFormState, number>({
    emptyFormState: emptyCourseFormState,
    getId: (course) => course.id,
    toFormState: toCourseFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage, setSuccessMessage);

  const filterCourse = useCallback(
    (course: Course) => {
      const matchesText = [
        course.code,
        course.title,
        course.description,
        course.categoryName,
        course.isPromoted ? "promowany" : "standardowy",
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchText.toLowerCase());
      const matchesCategory =
        !selectedCategoryId || course.categoryId === Number(selectedCategoryId);
      const matchesPromotion =
        !promotionFilter || course.isPromoted === (promotionFilter === "true");

      return matchesText && matchesCategory && matchesPromotion;
    },
    [promotionFilter, searchText, selectedCategoryId]
  );

  const {
    items: filteredCourses,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<Course, CourseSortKey>({
    compareMap: courseSortComparators,
    filterItem: filterCourse,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: courses,
    numericKeys: numericCourseSortKeys,
  });

  const loadCourses = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await courseApi.getAllCourses();
      setCourses(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading courses:", error);
      setErrorMessage("Nie udało się pobrać kursów z API.");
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
      setErrorMessage("Nie udało się pobrać kategorii z API.");
    }
  }, []);

  useEffect(() => {
    void loadCourses();
    void loadReferenceData();
  }, [loadCourses, loadReferenceData]);

  const updateFormField = useCallback(
    (field: EditableCourseField, value: string) => {
      setFormState((currentFormState) => {
        const nextFormState = {
          ...currentFormState,
          [field]: value,
        };
        if (Object.keys(validationErrors).length > 0) {
          const validationResult = getCourseValidationResult(nextFormState);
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
    restoreFormState(courses);
  }, [courses, restoreFormState]);

  const handleCreate = useCallback(() => {
    setActiveTab("details");
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationResult = getCourseValidationResult(formState);
    const isCreating = formState.id === null;
    const createdCourseSnapshot = isCreating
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
          ? async () => courseApi.createCourse(toCreateCourseRequest(formState))
          : async () => courseApi.updateCourse(toUpdateCourseRequest(formState)),
      errorMessage: "Nie udało się zapisać kursu.",
      logLabel: "saving course",
      successMessage: "zapisano pomyślnie",
    });

    if (wasSaved) {
      setValidationErrors({});
      const loadedCourses = await loadCourses();

      if (createdCourseSnapshot) {
        const createdCourse = loadedCourses.find(
          (course) =>
            course.code.trim().toLowerCase() === createdCourseSnapshot.code &&
            course.title.trim().toLowerCase() === createdCourseSnapshot.title &&
            course.description.trim() === createdCourseSnapshot.description &&
            course.isPromoted === createdCourseSnapshot.isPromoted &&
            course.categoryId === createdCourseSnapshot.categoryId
        );

        if (createdCourse) {
          setActiveTab("details");
          selectEntity(createdCourse);
        }
      }
    }
  }, [executeCrudAction, formState, loadCourses, selectEntity]);

  const handleSelectCourse = useCallback(
    (course: Course) => {
      setActiveTab("details");
      setValidationErrors({});
      selectEntity(course);
    },
    [selectEntity]
  );

  const selectedCourse = courses.find((course) => course.id === selectedId) ?? null;

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunąć ten kurs?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => courseApi.deleteCourse(formState.id!),
      errorMessage: "Nie udało się usunąć kursu.",
      logLabel: "deleting course",
    });

    if (wasDeleted) {
      await loadCourses();
    }
  }, [executeCrudAction, formState.id, loadCourses]);

  return {
    activeTab,
    categories,
    errorMessage,
    filteredCourses,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    loadCourses,
    selectedCourse,
    promotionFilter,
    searchText,
    selectedCategoryId,
    selectedCourseId: selectedId,
    setActiveTab,
    setPromotionFilter,
    setSearchText,
    setSelectedCategoryId,
    sortDirection,
    sortKey,
    updateFormField,
    validationErrors,
    onSelectCourse: handleSelectCourse,
    successMessage,
  };
}
