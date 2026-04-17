import { useCallback, useEffect, useState } from "react";
import { courseApi } from "@/features/courses/api/courseApi";
import { courseDeliveryFormApi } from "@/features/course-delivery-forms/api/courseDeliveryFormApi";
import type { CourseDeliveryForm } from "@/features/course-delivery-forms/types/courseDeliveryForm";
import {
  createEmptyDeliveryFormState,
  getCourseValidationError,
  getCoursesApiErrorMessage,
  toCourseFormState,
  toCreateCourseRequest,
  toUpdateCourseRequest,
} from "@/features/courses/mappers/courseMappers";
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
import { lecturerApi } from "@/features/lecturers/api/lecturerApi";
import type { Lecturer } from "@/features/lecturers/types/lecturer";
import { semesterApi } from "@/features/semesters/api/semesterApi";
import type { Semester } from "@/features/semesters/types/semester";
import { subjectApi } from "@/features/subjects/api/subjectApi";
import type { Subject } from "@/features/subjects/types/subject";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const courseSortComparators: Record<CourseSortKey, (left: Course, right: Course) => number> = {
  id: (left, right) => left.id - right.id,
  code: (left, right) => left.code.localeCompare(right.code),
  subjectTitle: (left, right) =>
    `${left.subjectCode} ${left.subjectTitle}`.localeCompare(
      `${right.subjectCode} ${right.subjectTitle}`
    ),
  semesterName: (left, right) => left.semesterName.localeCompare(right.semesterName),
  statusLabel: (left, right) => left.statusLabel.localeCompare(right.statusLabel),
  mainLecturerFullName: (left, right) =>
    left.mainLecturerFullName.localeCompare(right.mainLecturerFullName),
  price: (left, right) => left.price - right.price,
  startDate: (left, right) => left.startDate.localeCompare(right.startDate),
  isActive: (left, right) => Number(left.isActive) - Number(right.isActive),
};

export function useCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [courseDeliveryForms, setCourseDeliveryForms] = useState<CourseDeliveryForm[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [activeTab, setActiveTab] = useState<CourseTab>("details");
  const [searchText, setSearchText] = useState(initialCourseFiltersState.searchText);
  const [selectedSubjectId, setSelectedSubjectId] = useState(
    initialCourseFiltersState.selectedSubjectId
  );
  const [selectedSemesterId, setSelectedSemesterId] = useState(
    initialCourseFiltersState.selectedSemesterId
  );
  const [selectedStatus, setSelectedStatus] = useState(initialCourseFiltersState.selectedStatus);
  const [activeFilter, setActiveFilter] = useState(initialCourseFiltersState.activeFilter);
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
  } = useSelectedEntity<Course, CourseFormState, number>({
    emptyFormState: emptyCourseFormState,
    getId: (course) => course.id,
    toFormState: toCourseFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage, setSuccessMessage);

  const filterCourse = useCallback(
    (course: Course) => {
      const haystack = [
        course.code,
        course.subjectCode,
        course.subjectTitle,
        course.semesterName,
        course.mainLecturerFullName,
        course.defaultLocation,
        course.defaultDeliveryMode,
        course.statusLabel,
        course.deliveries.map((delivery) => delivery.courseDeliveryFormName).join(" "),
      ]
        .join(" ")
        .toLowerCase();

      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesSubject = !selectedSubjectId || course.subjectId === Number(selectedSubjectId);
      const matchesSemester =
        !selectedSemesterId || course.semesterId === Number(selectedSemesterId);
      const matchesStatus = !selectedStatus || course.status === Number(selectedStatus);
      const matchesActivity = !activeFilter || course.isActive === (activeFilter === "true");

      return (
        matchesText &&
        matchesSubject &&
        matchesSemester &&
        matchesStatus &&
        matchesActivity
      );
    },
    [activeFilter, searchText, selectedSemesterId, selectedStatus, selectedSubjectId]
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
      setErrorMessage("Nie udalo sie pobrac kursow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  const loadReferenceData = useCallback(async () => {
    const [subjectsResult, semestersResult, lecturersResult, deliveryFormsResult] =
      await Promise.allSettled([
        subjectApi.getAllSubjects(),
        semesterApi.getAllSemesters(),
        lecturerApi.getAllLecturers(),
        courseDeliveryFormApi.getAllCourseDeliveryForms(),
      ]);

    if (subjectsResult.status === "fulfilled") {
      setSubjects(subjectsResult.value);
    }

    if (semestersResult.status === "fulfilled") {
      setSemesters(semestersResult.value);
    }

    if (lecturersResult.status === "fulfilled") {
      setLecturers(lecturersResult.value);
    }

    if (deliveryFormsResult.status === "fulfilled") {
      setCourseDeliveryForms(deliveryFormsResult.value);
    }

    if (
      subjectsResult.status === "rejected" ||
      semestersResult.status === "rejected" ||
      lecturersResult.status === "rejected" ||
      deliveryFormsResult.status === "rejected"
    ) {
      setErrorMessage("Nie udalo sie pobrac wszystkich danych pomocniczych.");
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

  const addDelivery = useCallback(() => {
    setFormState((current) => ({
      ...current,
      deliveries: [
        ...current.deliveries,
        createEmptyDeliveryFormState(current.deliveries.length + 1),
      ],
    }));
  }, [setFormState]);

  const removeDelivery = useCallback(
    (index: number) => {
      setFormState((current) => ({
        ...current,
        deliveries: current.deliveries
          .filter((_, currentIndex) => currentIndex !== index)
          .map((delivery, currentIndex) => ({
            ...delivery,
            sortOrder: currentIndex + 1,
          })),
      }));
    },
    [setFormState]
  );

  const updateDeliveryField = useCallback(
    (
      index: number,
      field: "courseDeliveryFormId" | "lecturerId" | "durationHours",
      value: string
    ) => {
      setFormState((current) => ({
        ...current,
        deliveries: current.deliveries.map((delivery, currentIndex) =>
          currentIndex === index ? { ...delivery, [field]: value } : delivery
        ),
      }));
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    restoreFormState(courses);
  }, [courses, restoreFormState]);

  const handleCreate = useCallback(() => {
    setActiveTab("details");
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationError = getCourseValidationError(formState);
    const createdCourseSnapshot =
      formState.id === null
        ? {
            subjectId: Number(formState.subjectId),
            semesterId: Number(formState.semesterId),
            code: formState.code.trim().toLowerCase(),
            startDate: formState.startDate,
          }
        : null;

    if (validationError) {
      setErrorMessage(validationError);
      setActiveTab("details");
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => courseApi.createCourse(toCreateCourseRequest(formState))
          : async () => courseApi.updateCourse(toUpdateCourseRequest(formState)),
      errorMessage: "Nie udalo sie zapisac kursu.",
      getErrorMessage: (error) => getCoursesApiErrorMessage(error, "Nie udalo sie zapisac kursu."),
      logLabel: "saving course",
      successMessage: "zapisano pomyslnie",
    });

    if (wasSaved) {
      const loadedCourses = await loadCourses();

      if (createdCourseSnapshot) {
        const createdCourse = loadedCourses.find(
          (course) =>
            course.subjectId === createdCourseSnapshot.subjectId &&
            course.semesterId === createdCourseSnapshot.semesterId &&
            course.code.trim().toLowerCase() === createdCourseSnapshot.code &&
            course.startDate.slice(0, 10) === createdCourseSnapshot.startDate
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
      selectEntity(course);
    },
    [selectEntity]
  );

  const selectedCourse = courses.find((course) => course.id === selectedId) ?? null;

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
      getErrorMessage: (error) => getCoursesApiErrorMessage(error, "Nie udalo sie usunac kursu."),
      logLabel: "deleting course",
    });

    if (wasDeleted) {
      await loadCourses();
    }
  }, [executeCrudAction, formState.id, loadCourses]);

  return {
    activeFilter,
    activeTab,
    addDelivery,
    courseDeliveryForms,
    courses: filteredCourses,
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
    loadCourses,
    onSelectCourse: handleSelectCourse,
    removeDelivery,
    searchText,
    selectedCourse,
    selectedCourseId: selectedId,
    selectedSemesterId,
    selectedStatus,
    selectedSubjectId,
    semesters,
    setActiveFilter,
    setActiveTab,
    setSearchText,
    setSelectedSemesterId,
    setSelectedStatus,
    setSelectedSubjectId,
    sortDirection,
    sortKey,
    subjects,
    successMessage,
    updateDeliveryField,
    updateFormField,
  };
}
