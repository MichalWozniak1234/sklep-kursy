import { useCallback, useEffect, useRef, useState } from "react";
import { courseImageLibraryApi } from "@/features/course-image-library/api/courseImageLibraryApi";
import type { CourseImageLibraryItem } from "@/features/course-image-library/types/courseImageLibrary";
import { courseApi } from "@/features/courses/api/courseApi";
import {
  createCourseDeliveryStateFromSubjectDelivery,
  getCourseDeliveryWarnings,
  getCourseValidationResult,
  getCoursesApiErrorMessage,
  toCourseListItem,
  toCourseFormState,
  toCreateCourseRequest,
  toUpdateCourseRequest,
} from "@/features/courses/mappers/courseMappers";
import type { Course, CourseListItem } from "@/features/courses/types/course";
import {
  emptyCourseFormState,
  initialCourseFiltersState,
  numericCourseSortKeys,
  type CourseFormState,
  type CourseSortKey,
  type CourseTab,
  type EditableCourseField,
} from "@/features/courses/types/courseForm";
import { deliveryModeApi } from "@/features/delivery-modes/api/deliveryModeApi";
import type { DeliveryMode } from "@/features/delivery-modes/types/deliveryMode";
import { lecturerApi } from "@/features/lecturers/api/lecturerApi";
import type { LecturerPickerItem } from "@/features/lecturers/types/lecturer";
import { semesterApi } from "@/features/semesters/api/semesterApi";
import type { Semester } from "@/features/semesters/types/semester";
import { subjectApi } from "@/features/subjects/api/subjectApi";
import type {
  SubjectCourseSetupItem,
  SubjectListItem,
} from "@/features/subjects/types/subject";
import { systemParameterApi } from "@/features/system-parameters/api/systemParameterApi";
import { SystemParameterKeys } from "@/features/system-parameters/types/systemParameter";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";
import {
  formatPlanLessonHours,
  planLessonHoursToStorageMinutes,
} from "@/utils/lessonHours";
import { hasValidationErrors } from "@/utils/validation";

const courseSortComparators: Record<
  CourseSortKey,
  (left: CourseListItem, right: CourseListItem) => number
> = {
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
  isActive: (left, right) => Number(left.isActive) - Number(right.isActive),
};

function formatTotalDurationHours(deliveries: CourseFormState["deliveries"]) {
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

export function useCoursesPage() {
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [subjects, setSubjects] = useState<SubjectCourseSetupItem[]>([]);
  const [subjectFilterItems, setSubjectFilterItems] = useState<SubjectListItem[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [lecturers, setLecturers] = useState<LecturerPickerItem[]>([]);
  const [deliveryModes, setDeliveryModes] = useState<DeliveryMode[]>([]);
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
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDeletingImage, setIsDeletingImage] = useState(false);
  const [isLoadingImageLibrary, setIsLoadingImageLibrary] = useState(false);
  const [isSelectingImageFromLibrary, setIsSelectingImageFromLibrary] = useState(false);
  const [isRandomizingImage, setIsRandomizingImage] = useState(false);
  const [isGeneratingAiImage, setIsGeneratingAiImage] = useState(false);
  const [imageLibraryItems, setImageLibraryItems] = useState<CourseImageLibraryItem[]>([]);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);

  const {
    formState,
    isCreating,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<Course, CourseFormState, number>({
    emptyFormState: emptyCourseFormState,
    getId: (course) => course.id,
    toFormState: toCourseFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const codeCheckTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filterCourse = useCallback(
    (course: CourseListItem) => {
      const haystack = [
        course.code,
        course.subjectCode,
        course.subjectTitle,
        course.semesterName,
        course.mainLecturerFullName,
        course.statusLabel,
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
    setSort,
  } = useSortableList<CourseListItem, CourseSortKey>({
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
      const data = await courseApi.getCourseList();
      setCourses(data);
      return data;
    } catch (error) {
      console.error("Error while loading courses:", error);
      setErrorMessage("Nie udalo sie pobrac kursow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadReferenceData = useCallback(async () => {
    const [
      subjectListResult,
      subjectCourseSetupResult,
      semestersResult,
      lecturersResult,
      deliveryModesResult,
      defaultCourseCapacityResult,
    ] = await Promise.allSettled([
      subjectApi.getSubjectList(),
      subjectApi.getSubjectCourseSetupItems(),
      semesterApi.getAllSemesters(),
      lecturerApi.getLecturerPickerItems(),
      deliveryModeApi.getAllDeliveryModes(),
      systemParameterApi.getSystemParameterByKey(SystemParameterKeys.defaultCourseCapacity),
    ]);

    if (subjectListResult.status === "fulfilled") {
      setSubjectFilterItems(subjectListResult.value);
    }

    if (subjectCourseSetupResult.status === "fulfilled") {
      setSubjects(subjectCourseSetupResult.value);
    }

    if (semestersResult.status === "fulfilled") {
      setSemesters(semestersResult.value);
    }

    if (lecturersResult.status === "fulfilled") {
      setLecturers(lecturersResult.value);
    }

    if (deliveryModesResult.status === "fulfilled") {
      setDeliveryModes(deliveryModesResult.value);
    }

    if (defaultCourseCapacityResult.status === "fulfilled") {
      const parsedDefaultCourseCapacity = Number(defaultCourseCapacityResult.value.value);
      if (Number.isInteger(parsedDefaultCourseCapacity) && parsedDefaultCourseCapacity > 0) {
        setDefaultCourseCapacity(defaultCourseCapacityResult.value.value);
      }
    }

    if (
      subjectListResult.status === "rejected" ||
      subjectCourseSetupResult.status === "rejected" ||
      semestersResult.status === "rejected" ||
      lecturersResult.status === "rejected" ||
      deliveryModesResult.status === "rejected"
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
        const next = { ...current };
        let changed = false;

        if (field in current) {
          delete next[field as string];
          changed = true;
        }
        if (field === "subjectId" && "deliveries" in current) {
          delete next.deliveries;
          changed = true;
        }

        if (field === "code" && !value.trim()) {
          next.code = "Uzupelnij kod kursu.";
          changed = true;
        }

        return changed ? next : current;
      });

      if (field === "code") {
        if (codeCheckTimerRef.current) {
          clearTimeout(codeCheckTimerRef.current);
        }

        const trimmed = value.trim();
        if (trimmed) {
          codeCheckTimerRef.current = setTimeout(async () => {
            try {
              const isUnique = await courseApi.checkCodeUnique(trimmed, formState.id);
              if (!isUnique) {
                setValidationErrors((current) => ({
                  ...current,
                  code: "Kod kursu musi byc unikalny.",
                }));
              }
            } catch {
              // ignore network errors for live check
            }
          }, 400);
        }
      }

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

        if (field === "startDate") {
          updated.isStartDateManuallyChanged = true;
        }

        if (field === "endDate") {
          updated.isEndDateManuallyChanged = true;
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
            if (!updated.isStartDateManuallyChanged) {
              updated.startDate = toDateInputValue(match.startDate);
            }
            if (!updated.isEndDateManuallyChanged) {
              updated.endDate = toDateInputValue(match.endDate);
            }
          }
        }

        if (field === "mainLecturerId") {
          const match = lecturers.find((lecturer) => String(lecturer.id) === value);
          if (match) {
            updated.mainLecturerFullName = match.fullName;
          }
        }

        if (field === "defaultDeliveryModeId") {
          const match = deliveryModes.find((mode) => String(mode.id) === value);
          updated.defaultDeliveryModeName = match?.name ?? "";
        }

        return updated;
      });

    },
    [deliveryModes, formState.id, lecturers, semesters, setFormState, subjects]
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
    if (selectedCourse) {
      selectEntity(selectedCourse);
      return;
    }

    resetSelection();
  }, [resetSelection, selectEntity, selectedCourse]);

  const handleCreate = useCallback(() => {
    setActiveTab("details");
    setValidationErrors({});
    setSelectedCourse(null);
    resetSelection(true);

    const now = Date.now();
    const currentSemester = semesters.find(
      (semester) =>
        new Date(semester.startDate).getTime() <= now &&
        new Date(semester.endDate).getTime() >= now
    );

    setFormState((currentFormState) => ({
      ...currentFormState,
      capacity: defaultCourseCapacity,
      semesterId: currentSemester ? String(currentSemester.id) : "",
      semesterName: currentSemester ? currentSemester.name : "",
      enrollmentStartAt: currentSemester
        ? toDateTimeInputValue(currentSemester.enrollmentStartAt)
        : "",
      enrollmentEndAt: currentSemester
        ? toDateTimeInputValue(currentSemester.enrollmentEndAt)
        : "",
      startDate: currentSemester ? toDateInputValue(currentSemester.startDate) : "",
      endDate: currentSemester ? toDateInputValue(currentSemester.endDate) : "",
    }));
  }, [defaultCourseCapacity, resetSelection, semesters, setFormState]);

  const handleSave = useCallback(async () => {
    const validationResult = getCourseValidationResult(formState);
    const isNewCourse = formState.id === null;

    if (hasValidationErrors(validationResult)) {
      setValidationErrors(validationResult.fieldErrors as Record<string, string>);
      setErrorMessage(validationResult.message);
      setActiveTab("details");
      return;
    }
    setValidationErrors({});

    const warnings = getCourseDeliveryWarnings(formState);

    if (warnings.length > 0) {
      const shouldContinue = window.confirm(
        `${warnings.join("\n")}\n\nCzy chcesz zapisac kurs mimo to?`
      );
      if (!shouldContinue) {
        return;
      }
    }

    const { data: savedCourse, wasSuccessful } = await executeCrudActionWithResult({
      action:
        isNewCourse
          ? async () => courseApi.createCourse(toCreateCourseRequest(formState))
          : async () => courseApi.updateCourse(toUpdateCourseRequest(formState)),
      errorMessage: "Nie udalo sie zapisac kursu.",
      getErrorMessage: (error) => getCoursesApiErrorMessage(error, "Nie udalo sie zapisac kursu."),
      logLabel: "saving course",
      successMessage: "zapisano pomyslnie",
    });

    if (!wasSuccessful || !savedCourse) {
      return;
    }

    setCourses((currentCourses) =>
      isNewCourse
        ? [toCourseListItem(savedCourse), ...currentCourses.filter((course) => course.id !== savedCourse.id)]
        : currentCourses.map((course) =>
            course.id === savedCourse.id ? toCourseListItem(savedCourse) : course
          )
    );

    if (isNewCourse) {
      setSort("id", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
    }

    setSelectedCourse(savedCourse);
    selectEntity(savedCourse);
    const subject = subjects.find((item) => item.id === savedCourse.subjectId);
    if (subject) {
      setFormState((current) =>
        current.id === savedCourse.id
          ? {
              ...current,
              suggestedPrice: subject.suggestedPrice.toString(),
            }
          : current
      );
    }
  }, [
    executeCrudActionWithResult,
    formState,
    selectEntity,
    setFormState,
    setSort,
    subjects,
  ]);

  const handleSelectCourse = useCallback(
    async (course: CourseListItem) => {
      setActiveTab("details");
      setErrorMessage("");

      try {
        const courseDetails = await courseApi.getCourseFormById(course.id);
        setSelectedCourse(courseDetails);
        selectEntity(courseDetails);

        const subject = subjects.find((item) => item.id === courseDetails.subjectId);
        if (subject) {
          setFormState((current) =>
            current.id === courseDetails.id
              ? {
                  ...current,
                  suggestedPrice: subject.suggestedPrice.toString(),
                }
              : current
          );
        }
      } catch (error) {
        console.error("Error while loading course details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow kursu z API.");
      }
    },
    [selectEntity, setFormState, subjects]
  );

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
      setSelectedCourse(null);
      resetSelection();
      await loadCourses();
    }
  }, [executeCrudAction, formState.id, loadCourses, resetSelection]);

  const handleSyncStatuses = useCallback(async () => {
    const confirmed = window.confirm(
      "Czy na pewno chcesz zaktualizowac statusy kursow wzgledem semestrow?"
    );
    if (!confirmed) {
      return;
    }

    const { data, wasSuccessful } = await executeCrudActionWithResult({
      action: () => courseApi.syncStatuses(),
      errorMessage: "Nie udalo sie zaktualizowac statusow kursow.",
      getErrorMessage: (error) =>
        getCoursesApiErrorMessage(error, "Nie udalo sie zaktualizowac statusow kursow."),
      logLabel: "syncing course statuses",
    });

    if (!wasSuccessful || !data) {
      return;
    }

    setSuccessMessage(
      `Ustawiono ${data.completedCount} zakonczonych i ${data.draftCount} szkicow.`
    );
    await loadCourses();

    if (selectedId == null) {
      return;
    }

    try {
      const courseDetails = await courseApi.getCourseFormById(selectedId);
      setSelectedCourse(courseDetails);
      selectEntity(courseDetails);
    } catch (error) {
      console.error("Error while reloading course details after status sync:", error);
    }
  }, [executeCrudActionWithResult, loadCourses, selectEntity, selectedId]);

  const handleUploadImage = useCallback(
    async (file: File) => {
      if (!formState.id) {
        return;
      }

      setIsUploadingImage(true);
      setImageUploadError(null);

      try {
        const savedCourse = await courseApi.uploadCourseImage(formState.id, file);
        setSelectedCourse(savedCourse);
        selectEntity(savedCourse);
        setSuccessMessage("Zdjecie zostalo wgrane.");
      } catch (error) {
        setImageUploadError(getCoursesApiErrorMessage(error, "Nie udalo sie wgrac zdjecia."));
      } finally {
        setIsUploadingImage(false);
      }
    },
    [formState.id, selectEntity]
  );

  const loadCourseImageLibrary = useCallback(
    async (categoryId?: number | null) => {
      setIsLoadingImageLibrary(true);
      setImageUploadError(null);

      try {
        const images = await courseImageLibraryApi.getList(categoryId);
        setImageLibraryItems(images);
      } catch (error) {
        console.error("Error while loading course image library:", error);
        setImageUploadError("Nie udalo sie pobrac biblioteki zdjec.");
      } finally {
        setIsLoadingImageLibrary(false);
      }
    },
    []
  );

  const handleSelectImageFromLibrary = useCallback(
    async (imageId: number) => {
      if (!formState.id) {
        return;
      }

      setIsSelectingImageFromLibrary(true);
      setImageUploadError(null);

      try {
        const savedCourse = await courseApi.selectCourseImageFromLibrary(formState.id, imageId);
        setSelectedCourse(savedCourse);
        selectEntity(savedCourse);
        setSuccessMessage("Zdjecie zostalo przypisane do kursu.");
      } catch (error) {
        setImageUploadError(
          getCoursesApiErrorMessage(error, "Nie udalo sie przypisac zdjecia z biblioteki.")
        );
      } finally {
        setIsSelectingImageFromLibrary(false);
      }
    },
    [formState.id, selectEntity]
  );

  const handleRandomizeImage = useCallback(async () => {
    if (!formState.id) {
      return;
    }

    setIsRandomizingImage(true);
    setImageUploadError(null);

    try {
      const savedCourse = await courseApi.randomizeCourseImage(formState.id);
      setSelectedCourse(savedCourse);
      selectEntity(savedCourse);
      setSuccessMessage("Wylosowano zdjecie z kategorii przedmiotu.");
    } catch (error) {
      setImageUploadError(getCoursesApiErrorMessage(error, "Nie udalo sie wylosowac zdjecia."));
    } finally {
      setIsRandomizingImage(false);
    }
  }, [formState.id, selectEntity]);

  const handleGenerateAiImage = useCallback(async () => {
    if (!formState.id) {
      return;
    }

    setIsGeneratingAiImage(true);
    setImageUploadError(null);

    try {
      const savedCourse = await courseApi.generateCourseAiImage(formState.id);
      setSelectedCourse(savedCourse);
      selectEntity(savedCourse);
      setSuccessMessage("Wygenerowano zdjecie AI i przypisano je do kursu.");
    } catch (error) {
      setImageUploadError(
        getCoursesApiErrorMessage(error, "Nie udalo sie wygenerowac zdjecia AI.")
      );
    } finally {
      setIsGeneratingAiImage(false);
    }
  }, [formState.id, selectEntity]);

  const handleDeleteImage = useCallback(async () => {
    if (!formState.id || !formState.imageUrl) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac zdjecie kursu?");
    if (!confirmed) {
      return;
    }

    setIsDeletingImage(true);
    setImageUploadError(null);

    try {
      const savedCourse = await courseApi.deleteCourseImage(formState.id);
      setSelectedCourse(savedCourse);
      selectEntity(savedCourse);
      setSuccessMessage("Zdjecie zostalo usuniete.");
    } catch (error) {
      setImageUploadError(getCoursesApiErrorMessage(error, "Nie udalo sie usunac zdjecia."));
    } finally {
      setIsDeletingImage(false);
    }
  }, [formState.id, formState.imageUrl, selectEntity]);

  return {
    activeFilter,
    activeTab,
    courses: filteredCourses,
    errorMessage,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleDeleteImage,
    handleGenerateAiImage,
    handleRandomizeImage,
    handleSave,
    handleSortChange,
    handleSelectImageFromLibrary,
    handleSyncStatuses,
    handleUploadImage,
    imageUploadError,
    imageLibraryItems,
    isCreating,
    isDeletingImage,
    isGeneratingAiImage,
    isLoadingImageLibrary,
    isLoading,
    isRandomizingImage,
    isSaving,
    isSelectingImageFromLibrary,
    isUploadingImage,
    deliveryModes,
    lecturers,
    loadCourseImageLibrary,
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
    subjectFilterItems,
    tableResetToFirstPageKey,
    subjects,
    successMessage,
    validationErrors,
    addDeliveryLecturer,
    removeDeliveryLecturer,
    updateDeliveryLecturerField,
    updateFormField,
  };
}

function toDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function toDateTimeInputValue(value: string | null) {
  return value ? value.slice(0, 16) : "";
}
