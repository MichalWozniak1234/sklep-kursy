import { useCallback, useEffect, useState } from "react";
import { courseApi } from "@/features/courses/api/courseApi";
import {
  createCourseDeliveryStateFromSubjectDelivery,
  getCourseValidationResult,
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
import { systemParameterApi } from "@/features/system-parameters/api/systemParameterApi";
import { SystemParameterKeys } from "@/features/system-parameters/types/systemParameter";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";
import { hasValidationErrors } from "@/utils/validation";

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
  isPromoted: (left, right) => Number(left.isPromoted) - Number(right.isPromoted),
  price: (left, right) => left.price - right.price,
  startDate: (left, right) => left.startDate.localeCompare(right.startDate),
  isActive: (left, right) => Number(left.isActive) - Number(right.isActive),
};

function formatTotalDurationHours(deliveries: CourseFormState["deliveries"]) {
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

export function useCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [defaultCourseCapacity, setDefaultCourseCapacity] = useState(emptyCourseFormState.capacity);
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
    const [
      subjectsResult,
      semestersResult,
      lecturersResult,
      defaultCourseCapacityResult,
    ] = await Promise.allSettled([
      subjectApi.getAllSubjects(),
      semesterApi.getAllSemesters(),
      lecturerApi.getAllLecturers(),
      systemParameterApi.getSystemParameterByKey(SystemParameterKeys.defaultCourseCapacity),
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

    if (defaultCourseCapacityResult.status === "fulfilled") {
      const parsedDefaultCourseCapacity = Number(defaultCourseCapacityResult.value.value);
      if (Number.isInteger(parsedDefaultCourseCapacity) && parsedDefaultCourseCapacity > 0) {
        setDefaultCourseCapacity(defaultCourseCapacityResult.value.value);
      }
    }

    if (
      subjectsResult.status === "rejected" ||
      semestersResult.status === "rejected" ||
      lecturersResult.status === "rejected"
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
      setValidationErrors((current) => {
        if (!(field in current) && !(field === "subjectId" && "deliveries" in current)) {
          return current;
        }

        const next = { ...current };
        delete next[field as string];
        if (field === "subjectId") {
          delete next.deliveries;
        }
        return next;
      });

      setFormState((currentFormState) => {
        const updated: CourseFormState = {
          ...currentFormState,
          [field]: value,
        };

        if (field === "price") {
          updated.isPriceManuallyChanged = true;
        }

        if (field === "enrollmentStartAt") {
          updated.isEnrollmentStartManuallyChanged = true;
        }

        if (field === "enrollmentEndAt") {
          updated.isEnrollmentEndManuallyChanged = true;
        }

        if (field === "subjectId") {
          const match = subjects.find((subject) => String(subject.id) === value);
          if (match) {
            const suggestedPrice = match.suggestedPrice.toString();
            updated.subjectDisplayName = `${match.code} - ${match.title}`;
            updated.deliveries = match.deliveries.map((delivery, index) =>
              createCourseDeliveryStateFromSubjectDelivery(delivery, index + 1)
            );
            updated.totalDurationHours = formatTotalDurationHours(updated.deliveries);
            updated.suggestedPrice = suggestedPrice;
            if (!updated.isPriceManuallyChanged) {
              updated.price = suggestedPrice;
            }
          } else {
            updated.subjectDisplayName = "";
            updated.deliveries = [];
            updated.totalDurationHours = "0";
            updated.suggestedPrice = "0";
            if (!updated.isPriceManuallyChanged) {
              updated.price = "0";
            }
          }
        }

        if (field === "semesterId") {
          const match = semesters.find((semester) => String(semester.id) === value);
          if (match) {
            updated.semesterName = match.name;
            if (!updated.isEnrollmentStartManuallyChanged) {
              updated.enrollmentStartAt = toDateTimeInputValue(match.enrollmentStartAt);
            }
            if (!updated.isEnrollmentEndManuallyChanged) {
              updated.enrollmentEndAt = toDateTimeInputValue(match.enrollmentEndAt);
            }
          }
        }

        if (field === "mainLecturerId") {
          const match = lecturers.find((lecturer) => String(lecturer.id) === value);
          if (match) {
            updated.mainLecturerFullName = match.fullName;
          }
        }

        return updated;
      });

    },
    [lecturers, semesters, setFormState, subjects]
  );

  const updateDeliveryLecturerField = useCallback(
    (deliveryIndex: number, lecturerIndex: number, value: string) => {
      setFormState((current) => ({
        ...current,
        deliveries: current.deliveries.map((delivery, currentDeliveryIndex) =>
          currentDeliveryIndex === deliveryIndex
            ? {
                ...delivery,
                lecturers: delivery.lecturers.map((deliveryLecturer, currentLecturerIndex) =>
                  currentLecturerIndex === lecturerIndex
                    ? {
                        lecturerId: value,
                        lecturerFullName:
                          lecturers.find((lecturer) => String(lecturer.id) === value)?.fullName ??
                          "",
                      }
                    : deliveryLecturer
                ),
              }
            : delivery
        ),
      }));
    },
    [lecturers, setFormState]
  );

  const addDeliveryLecturer = useCallback(
    (deliveryIndex: number) => {
      setFormState((current) => ({
        ...current,
        deliveries: current.deliveries.map((delivery, currentDeliveryIndex) =>
          currentDeliveryIndex === deliveryIndex
            ? {
                ...delivery,
                lecturers: [...delivery.lecturers, { lecturerId: "", lecturerFullName: "" }],
              }
            : delivery
        ),
      }));
    },
    [setFormState]
  );

  const removeDeliveryLecturer = useCallback(
    (deliveryIndex: number, lecturerIndex: number) => {
      setFormState((current) => ({
        ...current,
        deliveries: current.deliveries.map((delivery, currentDeliveryIndex) => {
          if (currentDeliveryIndex !== deliveryIndex) {
            return delivery;
          }

          const nextLecturers = delivery.lecturers.filter(
            (_, currentLecturerIndex) => currentLecturerIndex !== lecturerIndex
          );

          return {
            ...delivery,
            lecturers:
              nextLecturers.length > 0
                ? nextLecturers
                : [{ lecturerId: "", lecturerFullName: "" }],
          };
        }),
      }));
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    restoreFormState(courses);
  }, [courses, restoreFormState]);

  const handleCreate = useCallback(() => {
    setActiveTab("details");
    setValidationErrors({});
    resetSelection(true);
    setFormState((currentFormState) => ({
      ...currentFormState,
      capacity: defaultCourseCapacity,
    }));
  }, [defaultCourseCapacity, resetSelection, setFormState]);

  const handleSave = useCallback(async () => {
    const validationResult = getCourseValidationResult(formState);
    const createdCourseSnapshot =
      formState.id === null
        ? {
            subjectId: Number(formState.subjectId),
            semesterId: Number(formState.semesterId),
            code: formState.code.trim().toLowerCase(),
            startDate: formState.startDate,
          }
        : null;

    if (hasValidationErrors(validationResult)) {
      setValidationErrors(validationResult.fieldErrors as Record<string, string>);
      setErrorMessage(validationResult.message);
      setActiveTab(validationResult.fieldErrors.deliveries ? "organization" : "details");
      return;
    }
    setValidationErrors({});

    const mainLecturerId = formState.mainLecturerId ? Number(formState.mainLecturerId) : null;
    const mainLecturerMissingInDeliveries =
      mainLecturerId !== null &&
      !formState.deliveries.some((delivery) =>
        delivery.lecturers.some((lecturer) => Number(lecturer.lecturerId) === mainLecturerId)
      );

    if (mainLecturerMissingInDeliveries) {
      const shouldContinue = window.confirm(
        "Wybrany prowadzacy glowny nie jest przypisany do zadnej formy realizacji. Czy chcesz zapisac kurs mimo to?"
      );
      if (!shouldContinue) {
        return;
      }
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
          const subject = subjects.find((item) => item.id === createdCourse.subjectId);
          if (subject) {
            setFormState((current) =>
              current.id === createdCourse.id
                ? {
                    ...current,
                    suggestedPrice: subject.suggestedPrice.toString(),
                  }
                : current
            );
          }
        }
      }
    }
  }, [executeCrudAction, formState, loadCourses, selectEntity, setFormState, subjects]);

  const handleSelectCourse = useCallback(
    (course: Course) => {
      setActiveTab("details");
      selectEntity(course);
      const subject = subjects.find((item) => item.id === course.subjectId);
      if (subject) {
        setFormState((current) =>
          current.id === course.id
            ? {
                ...current,
                suggestedPrice: subject.suggestedPrice.toString(),
              }
            : current
        );
      }
    },
    [selectEntity, setFormState, subjects]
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
    validationErrors,
    addDeliveryLecturer,
    removeDeliveryLecturer,
    updateDeliveryLecturerField,
    updateFormField,
  };
}

function toDateTimeInputValue(value: string | null) {
  return value ? value.slice(0, 16) : "";
}
