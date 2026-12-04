import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { courseApi } from "@/features/courses/api/courseApi";
import {
  createCourseDeliveryStateFromSubjectDelivery,
  getCourseDeliveryWarnings,
  getCourseValidationResult,
  getCoursesApiErrorMessage,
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
  type CourseSortDirection,
  type CourseSortKey,
  type CourseTab,
  type EditableCourseField,
} from "@/features/courses/types/courseForm";
import { deliveryModeApi } from "@/features/delivery-modes/api/deliveryModeApi";
import type { DeliveryMode } from "@/features/delivery-modes/types/deliveryMode";
import type { LecturerPickerItem } from "@/features/lecturers/types/lecturer";
import { semesterApi } from "@/features/semesters/api/semesterApi";
import type { Semester } from "@/features/semesters/types/semester";
import { subjectApi } from "@/features/subjects/api/subjectApi";
import type { Subject, SubjectListItem } from "@/features/subjects/types/subject";
import { systemParameterApi } from "@/features/system-parameters/api/systemParameterApi";
import { SystemParameterKeys } from "@/features/system-parameters/types/systemParameter";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";
import {
  formatPlanLessonHours,
  planLessonHoursToStorageMinutes,
} from "@/utils/lessonHours";
import { hasValidationErrors } from "@/utils/validation";

function parseOptionalId(value: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function parseOptionalStatus(value: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : undefined;
}

function parseOptionalBool(value: string): boolean | undefined {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return undefined;
}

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
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [deliveryModes, setDeliveryModes] = useState<DeliveryMode[]>([]);
  const [defaultCourseCapacity, setDefaultCourseCapacity] = useState(emptyCourseFormState.capacity);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [searchText, setSearchTextState] = useState(initialCourseFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialCourseFiltersState.searchText);
  const [selectedSubjectId, setSelectedSubjectIdState] = useState(
    initialCourseFiltersState.selectedSubjectId
  );
  const [selectedSemesterId, setSelectedSemesterIdState] = useState(
    initialCourseFiltersState.selectedSemesterId
  );
  const [selectedStatus, setSelectedStatusState] = useState(initialCourseFiltersState.selectedStatus);
  const [activeFilter, setActiveFilterState] = useState(initialCourseFiltersState.activeFilter);
  const [sortKey, setSortKey] = useState<CourseSortKey>("id");
  const [sortDirection, setSortDirection] = useState<CourseSortDirection>("desc");
  const [activeTab, setActiveTab] = useState<CourseTab>("details");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDeletingImage, setIsDeletingImage] = useState(false);
  const [isSelectingImageFromLibrary, setIsSelectingImageFromLibrary] = useState(false);
  const [isRandomizingImage, setIsRandomizingImage] = useState(false);
  const [isGeneratingAiImage, setIsGeneratingAiImage] = useState(false);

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

  const resetToFirstPage = useCallback((update: () => void) => {
    update();
    setPage(1);
  }, []);

  const setSearchText = useCallback((value: string) => {
    setSearchTextState(value);
  }, []);
  const setSelectedSubjectId = useCallback(
    (value: string) => resetToFirstPage(() => setSelectedSubjectIdState(value)),
    [resetToFirstPage]
  );
  const setSelectedSemesterId = useCallback(
    (value: string) => resetToFirstPage(() => setSelectedSemesterIdState(value)),
    [resetToFirstPage]
  );
  const setSelectedStatus = useCallback(
    (value: string) => resetToFirstPage(() => setSelectedStatusState(value)),
    [resetToFirstPage]
  );
  const setActiveFilter = useCallback(
    (value: string) => resetToFirstPage(() => setActiveFilterState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: CourseSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" || numericCourseSortKeys.includes(nextSortKey) ? "desc" : "asc"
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

  const loadCourses = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await courseApi.getCourseList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        subjectId: parseOptionalId(selectedSubjectId),
        semesterId: parseOptionalId(selectedSemesterId),
        status: parseOptionalStatus(selectedStatus),
        isActive: parseOptionalBool(activeFilter),
        sortKey,
        sortDirection,
      });
      setCourses(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading courses:", error);
      setCourses(emptyPagedResult<CourseListItem>().items);
      setTotalCount(0);
      setErrorMessage("Nie udalo sie pobrac kursow z API.");
    } finally {
      setIsLoading(false);
    }
  }, [
    activeFilter,
    page,
    selectedSemesterId,
    selectedStatus,
    selectedSubjectId,
    serverSearch,
    sortDirection,
    sortKey,
  ]);

  const loadReferenceData = useCallback(async () => {
    const [
      semestersResult,
      deliveryModesResult,
      defaultCourseCapacityResult,
    ] = await Promise.allSettled([
      semesterApi.getAllSemesters(),
      deliveryModeApi.getAllDeliveryModes(),
      systemParameterApi.getSystemParameterByKey(SystemParameterKeys.defaultCourseCapacity),
    ]);

    if (semestersResult.status === "fulfilled") {
      setSemesters(semestersResult.value);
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
      semestersResult.status === "rejected" ||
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

        if (field === "defaultDeliveryModeId") {
          const match = deliveryModes.find((mode) => String(mode.id) === value);
          updated.defaultDeliveryModeName = match?.name ?? "";
        }

        return updated;
      });

    },
    [deliveryModes, formState.id, semesters, setFormState]
  );

  const applySubjectToForm = useCallback(
    (subject: Subject | null) => {
      setSelectedSubject(subject);
      setValidationErrors((current) => {
        const next = { ...current };
        let changed = false;

        if ("subjectId" in current) {
          delete next.subjectId;
          changed = true;
        }
        if ("deliveries" in current) {
          delete next.deliveries;
          changed = true;
        }

        return changed ? next : current;
      });

      setFormState((currentFormState) => {
        const updated: CourseFormState = { ...currentFormState };

        if (!subject) {
          updated.subjectId = "";
          updated.subjectDisplayName = "";
          updated.deliveries = [];
          updated.totalDurationHours = "0";
          updated.suggestedPrice = "0";
          if (!updated.isPriceManuallyChanged) {
            updated.price = "0";
          }
          return updated;
        }

        const suggestedPrice = subject.suggestedPrice.toString();
        updated.subjectId = String(subject.id);
        updated.subjectDisplayName = `${subject.code} - ${subject.title}`;
        updated.deliveries = subject.deliveries.map((delivery, index) =>
          createCourseDeliveryStateFromSubjectDelivery(delivery, index + 1)
        );
        updated.totalDurationHours = formatTotalDurationHours(updated.deliveries);
        updated.suggestedPrice = suggestedPrice;
        if (!updated.isPriceManuallyChanged) {
          updated.price = suggestedPrice;
        }

        return updated;
      });
    },
    [setFormState]
  );

  const handleSelectSubject = useCallback(
    (subject: SubjectListItem | null) => {
      if (!subject) {
        applySubjectToForm(null);
        return;
      }

      void subjectApi
        .getSubjectFormById(subject.id)
        .then(applySubjectToForm)
        .catch((error) => {
          console.error("Error while loading subject details:", error);
          setErrorMessage("Nie udalo sie pobrac przedmiotu z API.");
        });
    },
    [applySubjectToForm]
  );

  const handleSelectMainLecturer = useCallback(
    (lecturer: LecturerPickerItem | null) => {
      setFormState((currentFormState) => ({
        ...currentFormState,
        mainLecturerId: lecturer ? String(lecturer.id) : "",
        mainLecturerFullName: lecturer?.fullName ?? "",
      }));
    },
    [setFormState]
  );

  const updateDeliveryLecturerField = useCallback(
    (deliveryIndex: number, lecturerIndex: number, lecturer: LecturerPickerItem | null) => {
      setFormState((current) => ({
        ...current,
        deliveries: current.deliveries.map((delivery, currentDeliveryIndex) =>
          currentDeliveryIndex === deliveryIndex
            ? {
                ...delivery,
                lecturers: delivery.lecturers.map((deliveryLecturer, currentLecturerIndex) =>
                  currentLecturerIndex === lecturerIndex
                    ? {
                        lecturerId: lecturer ? String(lecturer.id) : "",
                        lecturerFullName: lecturer?.fullName ?? "",
                      }
                    : deliveryLecturer
                ),
              }
            : delivery
        ),
      }));
    },
    [setFormState]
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
    setSelectedSubject(null);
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

    setSelectedCourse(savedCourse);
    selectEntity(savedCourse);

    if (isNewCourse) {
      setSortKey("id");
      setSortDirection("desc");
      setPage(1);
    }

    await loadCourses();

    if (selectedSubject && selectedSubject.id === savedCourse.subjectId) {
      setFormState((current) =>
        current.id === savedCourse.id
          ? {
              ...current,
              suggestedPrice: selectedSubject.suggestedPrice.toString(),
            }
          : current
      );
    }
  }, [
    executeCrudActionWithResult,
    formState,
    loadCourses,
    selectEntity,
    selectedSubject,
    setFormState,
  ]);

  const handleSelectCourse = useCallback(
    async (course: CourseListItem) => {
      setActiveTab("details");
      setErrorMessage("");

      try {
        const courseDetails = await courseApi.getCourseFormById(course.id);
        setSelectedCourse(courseDetails);
        selectEntity(courseDetails);

        try {
          const subject = await subjectApi.getSubjectFormById(courseDetails.subjectId);
          setSelectedSubject(subject);
          setFormState((current) =>
            current.id === courseDetails.id
              ? {
                  ...current,
                  suggestedPrice: subject.suggestedPrice.toString(),
                  subjectDisplayName: `${subject.code} - ${subject.title}`,
                }
              : current
          );
        } catch (subjectError) {
          console.error("Error while loading subject details:", subjectError);
          setSelectedSubject(null);
        }
      } catch (error) {
        console.error("Error while loading course details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow kursu z API.");
      }
    },
    [selectEntity, setFormState]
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
      setSelectedSubject(null);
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
    courses,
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
    isCreating,
    isDeletingImage,
    isGeneratingAiImage,
    isLoading,
    isRandomizingImage,
    isSaving,
    isSelectingImageFromLibrary,
    isUploadingImage,
    deliveryModes,
    loadCourses,
    onSelectCourse: handleSelectCourse,
    onSelectMainLecturer: handleSelectMainLecturer,
    onSelectSubject: handleSelectSubject,
    page,
    searchText,
    selectedCourse,
    selectedCourseId: selectedId,
    selectedSemesterId,
    selectedStatus,
    selectedSubject,
    selectedSubjectId,
    semesters,
    setActiveFilter,
    setActiveTab,
    setPage,
    setSearchText,
    setSelectedSemesterId,
    setSelectedStatus,
    setSelectedSubjectId,
    sortDirection,
    sortKey,
    successMessage,
    totalCount,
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
