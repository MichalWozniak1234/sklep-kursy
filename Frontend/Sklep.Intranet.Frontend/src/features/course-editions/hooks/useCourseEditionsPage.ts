import { useCallback, useEffect, useState } from "react";
import { courseEditionApi } from "@/features/course-editions/api/courseEditionApi";
import {
  getCourseEditionValidationError,
  getCourseEditionsApiErrorMessage,
  toCourseEditionFormState,
  toCreateCourseEditionRequest,
  toUpdateCourseEditionRequest,
} from "@/features/course-editions/mappers/courseEditionMappers";
import type { CourseEdition } from "@/features/course-editions/types/courseEdition";
import {
  emptyCourseEditionFormState,
  initialCourseEditionFiltersState,
  numericCourseEditionSortKeys,
  type CourseEditionFormState,
  type CourseEditionSortKey,
  type CourseEditionTab,
  type EditableCourseEditionField,
} from "@/features/course-editions/types/courseEditionForm";
import { courseApi } from "@/features/courses/api/courseApi";
import type { Course } from "@/features/courses/types/course";
import { lecturerApi } from "@/features/lecturers/api/lecturerApi";
import type { Lecturer } from "@/features/lecturers/types/lecturer";
import { semesterApi } from "@/features/semesters/api/semesterApi";
import type { Semester } from "@/features/semesters/types/semester";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const courseEditionSortComparators: Record<
  CourseEditionSortKey,
  (left: CourseEdition, right: CourseEdition) => number
> = {
  id: (left, right) => left.id - right.id,
  editionCode: (left, right) => left.editionCode.localeCompare(right.editionCode),
  courseTitle: (left, right) => left.courseTitle.localeCompare(right.courseTitle),
  semesterName: (left, right) => left.semesterName.localeCompare(right.semesterName),
  statusLabel: (left, right) => left.statusLabel.localeCompare(right.statusLabel),
  mainLecturerFullName: (left, right) =>
    left.mainLecturerFullName.localeCompare(right.mainLecturerFullName),
  price: (left, right) => left.price - right.price,
  startDate: (left, right) => left.startDate.localeCompare(right.startDate),
  isActive: (left, right) => Number(left.isActive) - Number(right.isActive),
};

export function useCourseEditionsPage() {
  const [courseEditions, setCourseEditions] = useState<CourseEdition[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [activeTab, setActiveTab] = useState<CourseEditionTab>("details");
  const [searchText, setSearchText] = useState(
    initialCourseEditionFiltersState.searchText
  );
  const [selectedCourseId, setSelectedCourseId] = useState(
    initialCourseEditionFiltersState.selectedCourseId
  );
  const [selectedSemesterId, setSelectedSemesterId] = useState(
    initialCourseEditionFiltersState.selectedSemesterId
  );
  const [selectedStatus, setSelectedStatus] = useState(
    initialCourseEditionFiltersState.selectedStatus
  );
  const [activeFilter, setActiveFilter] = useState(
    initialCourseEditionFiltersState.activeFilter
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    formState,
    isCreating,
    restoreFormState,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<CourseEdition, CourseEditionFormState, number>({
    emptyFormState: emptyCourseEditionFormState,
    getId: (courseEdition) => courseEdition.id,
    toFormState: toCourseEditionFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage, setSuccessMessage);

  const filterCourseEdition = useCallback(
    (courseEdition: CourseEdition) => {
      const haystack = [
        courseEdition.editionCode,
        courseEdition.courseCode,
        courseEdition.courseTitle,
        courseEdition.semesterName,
        courseEdition.mainLecturerFullName,
        courseEdition.exerciseLecturerFullName,
        courseEdition.projectSupervisorFullName,
        courseEdition.defaultLocation,
        courseEdition.defaultDeliveryMode,
        courseEdition.statusLabel,
      ]
        .join(" ")
        .toLowerCase();

      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesCourse =
        !selectedCourseId || courseEdition.courseId === Number(selectedCourseId);
      const matchesSemester =
        !selectedSemesterId || courseEdition.semesterId === Number(selectedSemesterId);
      const matchesStatus =
        !selectedStatus || courseEdition.status === Number(selectedStatus);
      const matchesActivity =
        !activeFilter || courseEdition.isActive === (activeFilter === "true");

      return (
        matchesText &&
        matchesCourse &&
        matchesSemester &&
        matchesStatus &&
        matchesActivity
      );
    },
    [activeFilter, searchText, selectedCourseId, selectedSemesterId, selectedStatus]
  );

  const {
    items: filteredCourseEditions,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<CourseEdition, CourseEditionSortKey>({
    compareMap: courseEditionSortComparators,
    filterItem: filterCourseEdition,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: courseEditions,
    numericKeys: numericCourseEditionSortKeys,
  });

  const loadCourseEditions = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await courseEditionApi.getAllCourseEditions();
      setCourseEditions(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading course editions:", error);
      setErrorMessage("Nie udalo sie pobrac wydan kursow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  const loadReferenceData = useCallback(async () => {
    const [coursesResult, semestersResult, lecturersResult] = await Promise.allSettled([
      courseApi.getAllCourses(),
      semesterApi.getAllSemesters(),
      lecturerApi.getAllLecturers(),
    ]);

    if (coursesResult.status === "fulfilled") {
      setCourses(coursesResult.value);
    } else {
      console.error("Error while loading courses:", coursesResult.reason);
      setErrorMessage("Nie udalo sie pobrac kursow z API.");
    }

    if (semestersResult.status === "fulfilled") {
      setSemesters(semestersResult.value);
    } else {
      console.error("Error while loading semesters:", semestersResult.reason);
      setErrorMessage("Nie udalo sie pobrac semestrow z API.");
    }

    if (lecturersResult.status === "fulfilled") {
      setLecturers(lecturersResult.value);
    } else {
      console.error("Error while loading lecturers:", lecturersResult.reason);
      setErrorMessage("Nie udalo sie pobrac prowadzacych z API.");
    }
  }, []);

  useEffect(() => {
    void loadCourseEditions();
    void loadReferenceData();
  }, [loadCourseEditions, loadReferenceData]);

  const updateFormField = useCallback(
    (field: EditableCourseEditionField, value: string) => {
      setFormState((currentFormState) => ({
        ...currentFormState,
        [field]: value,
      }));
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    restoreFormState(courseEditions);
  }, [courseEditions, restoreFormState]);

  const handleCreate = useCallback(() => {
    setActiveTab("details");
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationError = getCourseEditionValidationError(formState);
    const createdEditionCode = formState.id === null ? formState.editionCode.trim() : null;

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () =>
              courseEditionApi.createCourseEdition(toCreateCourseEditionRequest(formState))
          : async () =>
              courseEditionApi.updateCourseEdition(toUpdateCourseEditionRequest(formState)),
      errorMessage: "Nie udalo sie zapisac wydania kursu.",
      getErrorMessage: (error) =>
        getCourseEditionsApiErrorMessage(
          error,
          "Nie udalo sie zapisac wydania kursu."
        ),
      logLabel: "saving course edition",
      successMessage: "zapisano pomyslnie",
    });

    if (wasSaved) {
      const loadedCourseEditions = await loadCourseEditions();

      if (createdEditionCode) {
        const createdCourseEdition = loadedCourseEditions.find(
          (courseEdition) => courseEdition.editionCode === createdEditionCode
        );

        if (createdCourseEdition) {
          setActiveTab("details");
          selectEntity(createdCourseEdition);
        }
      }
    }
  }, [executeCrudAction, formState, loadCourseEditions, selectEntity]);

  const handleSelectCourseEdition = useCallback(
    (courseEdition: CourseEdition) => {
      setActiveTab("details");
      selectEntity(courseEdition);
    },
    [selectEntity]
  );

  const selectedCourseEdition =
    courseEditions.find((courseEdition) => courseEdition.id === selectedId) ?? null;

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm(
      "Czy na pewno chcesz usunac to wydanie kursu?"
    );
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => courseEditionApi.deleteCourseEdition(formState.id!),
      errorMessage: "Nie udalo sie usunac wydania kursu.",
      getErrorMessage: (error) =>
        getCourseEditionsApiErrorMessage(
          error,
          "Nie udalo sie usunac wydania kursu."
        ),
      logLabel: "deleting course edition",
    });

    if (wasDeleted) {
      await loadCourseEditions();
    }
  }, [executeCrudAction, formState.id, loadCourseEditions]);

  return {
    activeTab,
    activeFilter,
    courses,
    courseEditions: filteredCourseEditions,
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
    lecturers,
    loadCourseEditions,
    onSelectCourseEdition: handleSelectCourseEdition,
    searchText,
    selectedCourseEdition,
    selectedCourseEditionId: selectedId,
    selectedCourseId,
    selectedSemesterId,
    selectedStatus,
    semesters,
    setActiveTab,
    setActiveFilter,
    setSearchText,
    setSelectedCourseId,
    setSelectedSemesterId,
    setSelectedStatus,
    sortDirection,
    sortKey,
    updateFormField,
    successMessage,
  };
}
