import { useCallback, useEffect, useState } from "react";
import { categoryApi } from "@/features/categories/api/categoryApi";
import { courseApi } from "@/features/courses/api/courseApi";
import { lecturerApi } from "@/features/lecturers/api/lecturerApi";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";
import type { Category } from "@/features/categories/types/category";
import type { Course } from "@/features/courses/types/course";
import type { Lecturer } from "@/features/lecturers/types/lecturer";
import {
  emptyCourseFormState,
  initialCourseFiltersState,
  numericCourseSortKeys,
  type CourseFormState,
  type CourseSortKey,
  type EditableCourseField,
} from "@/features/courses/types/courseForm";
import {
  getCourseValidationError,
  toCourseFormState,
  toCreateCourseRequest,
  toUpdateCourseRequest,
} from "@/features/courses/mappers/courseMappers";

const courseSortComparators: Record<CourseSortKey, (left: Course, right: Course) => number> = {
  id: (left, right) => left.id - right.id,
  code: (left, right) => left.code.localeCompare(right.code),
  title: (left, right) => left.title.localeCompare(right.title),
  price: (left, right) => left.price - right.price,
  categoryName: (left, right) => left.categoryName.localeCompare(right.categoryName),
  lecturerFullName: (left, right) =>
    left.lecturerFullName.localeCompare(right.lecturerFullName),
};

export function useCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [searchText, setSearchText] = useState(initialCourseFiltersState.searchText);
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    initialCourseFiltersState.selectedCategoryId
  );
  const [selectedLecturerId, setSelectedLecturerId] = useState(
    initialCourseFiltersState.selectedLecturerId
  );
  const [minPrice, setMinPrice] = useState(initialCourseFiltersState.minPrice);
  const [maxPrice, setMaxPrice] = useState(initialCourseFiltersState.maxPrice);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage);

  const filterCourse = useCallback(
    (course: Course) => {
      const parsedMinPrice = minPrice.trim() ? Number(minPrice) : Number.NaN;
      const parsedMaxPrice = maxPrice.trim() ? Number(maxPrice) : Number.NaN;
      const matchesText = [
        course.code,
        course.title,
        course.description,
        course.categoryName,
        course.lecturerFullName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchText.toLowerCase());
      const matchesCategory =
        !selectedCategoryId || course.categoryId === Number(selectedCategoryId);
      const matchesLecturer =
        !selectedLecturerId || course.lecturerId === Number(selectedLecturerId);
      const matchesMinPrice = Number.isNaN(parsedMinPrice) || course.price >= parsedMinPrice;
      const matchesMaxPrice = Number.isNaN(parsedMaxPrice) || course.price <= parsedMaxPrice;

      return (
        matchesText &&
        matchesCategory &&
        matchesLecturer &&
        matchesMinPrice &&
        matchesMaxPrice
      );
    },
    [maxPrice, minPrice, searchText, selectedCategoryId, selectedLecturerId]
  );

  const {
    items: filteredCourses,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<Course, CourseSortKey>({
    compareMap: courseSortComparators,
    filterItem: filterCourse,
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
      setErrorMessage("Nie udalo sie pobrac kursow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  const loadReferenceData = useCallback(async () => {
    const [categoriesResult, lecturersResult] = await Promise.allSettled([
      categoryApi.getAllCategories(),
      lecturerApi.getAllLecturers(),
    ]);

    if (categoriesResult.status === "fulfilled") {
      setCategories(categoriesResult.value);
    } else {
      console.error("Error while loading categories:", categoriesResult.reason);
      setErrorMessage("Nie udalo sie pobrac kategorii z API.");
    }

    if (lecturersResult.status === "fulfilled") {
      setLecturers(lecturersResult.value);
    } else {
      console.error("Error while loading lecturers:", lecturersResult.reason);
      setErrorMessage("Nie udalo sie pobrac prowadzacych z API.");
    }
  }, []);

  useEffect(() => {
    void loadCourses();
    void loadReferenceData();
  }, [loadCourses, loadReferenceData]);

  const updateFormField = useCallback(
    (field: EditableCourseField, value: string) => {
      setFormState((currentFormState) => ({
        ...currentFormState,
        [field]: value,
      }));
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    restoreFormState(courses);
  }, [courses, restoreFormState]);

  const handleCreate = useCallback(() => {
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationError = getCourseValidationError(formState);
    const isCreating = formState.id === null;
    const createdCourseSnapshot = isCreating
      ? {
          code: formState.code.trim().toLowerCase(),
          title: formState.title.trim().toLowerCase(),
          description: formState.description.trim(),
          price: Number(formState.price),
          categoryId: Number(formState.categoryId),
          lecturerId: Number(formState.lecturerId),
        }
      : null;

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => courseApi.createCourse(toCreateCourseRequest(formState))
          : async () => courseApi.updateCourse(toUpdateCourseRequest(formState)),
      errorMessage: "Nie udalo sie zapisac kursu.",
      logLabel: "saving course",
    });

    if (wasSaved) {
      const loadedCourses = await loadCourses();

      if (createdCourseSnapshot) {
        const createdCourse = loadedCourses.find(
          (course) =>
            course.code.trim().toLowerCase() === createdCourseSnapshot.code &&
            course.title.trim().toLowerCase() === createdCourseSnapshot.title &&
            course.description.trim() === createdCourseSnapshot.description &&
            course.price === createdCourseSnapshot.price &&
            course.categoryId === createdCourseSnapshot.categoryId &&
            course.lecturerId === createdCourseSnapshot.lecturerId
        );

        if (createdCourse) {
          selectEntity(createdCourse);
        }
      }
    }
  }, [executeCrudAction, formState, loadCourses, selectEntity]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac ten kurs?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => courseApi.deleteCourse(formState.id!),
      errorMessage: "Nie udalo sie usunac kursu.",
      logLabel: "deleting course",
    });

    if (wasDeleted) {
      await loadCourses();
    }
  }, [executeCrudAction, formState.id, loadCourses]);

  return {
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
    lecturers,
    loadCourses,
    searchText,
    selectedCategoryId,
    selectedCourseId: selectedId,
    selectedLecturerId,
    setMaxPrice,
    setMinPrice,
    setSearchText,
    setSelectedCategoryId,
    setSelectedLecturerId,
    sortDirection,
    sortKey,
    updateFormField,
    onSelectCourse: selectEntity,
    maxPrice,
    minPrice,
  };
}
