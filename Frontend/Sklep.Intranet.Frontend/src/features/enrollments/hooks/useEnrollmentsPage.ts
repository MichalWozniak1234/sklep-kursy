import { useCallback, useEffect, useMemo, useState } from "react";
import { buyerApi } from "@/features/buyers/api/buyerApi";
import type { Buyer } from "@/features/buyers/types/buyer";
import { courseApi } from "@/features/courses/api/courseApi";
import type { Course } from "@/features/courses/types/course";
import { enrollmentApi } from "@/features/enrollments/api/enrollmentApi";
import {
  getEnrollmentsApiErrorMessage,
  toEnrollmentStatusFormState,
  toUpdateEnrollmentStatusRequest,
} from "@/features/enrollments/mappers/enrollmentMappers";
import type { Enrollment } from "@/features/enrollments/types/enrollment";
import {
  emptyEnrollmentStatusFormState,
  initialEnrollmentFiltersState,
  numericEnrollmentSortKeys,
  type EditableEnrollmentStatusField,
  type EnrollmentSortKey,
  type EnrollmentStatusFormState,
} from "@/features/enrollments/types/enrollmentForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const enrollmentSortComparators: Record<
  EnrollmentSortKey,
  (left: Enrollment, right: Enrollment) => number
> = {
  id: (left, right) => left.id - right.id,
  buyerFullName: (left, right) => left.buyerFullName.localeCompare(right.buyerFullName),
  courseCode: (left, right) => left.courseCode.localeCompare(right.courseCode),
  courseTitle: (left, right) => left.courseTitle.localeCompare(right.courseTitle),
  statusLabel: (left, right) => left.statusLabel.localeCompare(right.statusLabel),
  progressPercentage: (left, right) => left.progressPercentage - right.progressPercentage,
};

export function useEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchText, setSearchText] = useState(
    initialEnrollmentFiltersState.searchText
  );
  const [statusFilter, setStatusFilter] = useState(
    initialEnrollmentFiltersState.statusFilter
  );
  const [buyerFilter, setBuyerFilter] = useState(
    initialEnrollmentFiltersState.buyerFilter
  );
  const [courseFilter, setCourseFilter] = useState(
    initialEnrollmentFiltersState.courseFilter
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const {
    formState,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<Enrollment, EnrollmentStatusFormState, number>({
    emptyFormState: emptyEnrollmentStatusFormState,
    getId: (enrollment) => enrollment.id,
    toFormState: toEnrollmentStatusFormState,
  });

  const { isSaving: isUpdatingStatus, executeCrudAction } = useCrudActions(setErrorMessage);

  const filterEnrollment = useCallback(
    (enrollment: Enrollment) => {
      const haystack = [
        enrollment.buyerFullName,
        enrollment.buyerEmail,
        enrollment.courseCode,
        enrollment.courseTitle,
        enrollment.courseEditionCode,
        enrollment.semesterName,
        enrollment.orderNumber,
        enrollment.statusLabel,
      ]
        .join(" ")
        .toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || enrollment.status === Number(statusFilter);
      const matchesBuyer = !buyerFilter || enrollment.buyerProfileId === Number(buyerFilter);
      const matchesCourse = !courseFilter || enrollment.courseId === Number(courseFilter);

      return matchesText && matchesStatus && matchesBuyer && matchesCourse;
    },
    [buyerFilter, courseFilter, searchText, statusFilter]
  );

  const {
    items: filteredEnrollments,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<Enrollment, EnrollmentSortKey>({
    compareMap: enrollmentSortComparators,
    filterItem: filterEnrollment,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: enrollments,
    numericKeys: numericEnrollmentSortKeys,
  });

  const loadEnrollments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await enrollmentApi.getAllEnrollments();
      setEnrollments(data);
      syncSelection(data);
    } catch (error) {
      console.error("Error while loading enrollments:", error);
      setErrorMessage("Nie udało się pobrać zapisów z API.");
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  const loadReferenceData = useCallback(async () => {
    const [buyersResult, coursesResult] = await Promise.allSettled([
      buyerApi.getAllBuyers(),
      courseApi.getAllCourses(),
    ]);

    if (buyersResult.status === "fulfilled") {
      setBuyers(buyersResult.value);
    } else {
      console.error("Error while loading buyers:", buyersResult.reason);
      setErrorMessage("Nie udało się pobrać kupujących z API.");
    }

    if (coursesResult.status === "fulfilled") {
      setCourses(coursesResult.value);
    } else {
      console.error("Error while loading courses:", coursesResult.reason);
      setErrorMessage("Nie udało się pobrać kursów z API.");
    }
  }, []);

  useEffect(() => {
    void loadEnrollments();
    void loadReferenceData();
  }, [loadEnrollments, loadReferenceData]);

  const updateField = useCallback(
    <TField extends EditableEnrollmentStatusField>(
      field: TField,
      value: EnrollmentStatusFormState[TField]
    ) => {
      setFormState((currentFormState) => ({
        ...currentFormState,
        [field]: value,
      }));
    },
    [setFormState]
  );

  const handleUpdateStatus = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const wasUpdated = await executeCrudAction({
      action: async () =>
        enrollmentApi.updateEnrollmentStatus(toUpdateEnrollmentStatusRequest(formState)),
      errorMessage: "Nie udało się zaktualizować statusu zapisu.",
      getErrorMessage: (error) =>
        getEnrollmentsApiErrorMessage(error, "Nie udało się zaktualizować statusu zapisu."),
      logLabel: "updating enrollment status",
    });

    if (wasUpdated) {
      await loadEnrollments();
    }
  }, [executeCrudAction, formState, loadEnrollments]);

  const selectedEnrollment = useMemo(
    () => enrollments.find((item) => item.id === selectedId) ?? null,
    [enrollments, selectedId]
  );

  return {
    buyers,
    buyerFilter,
    courseFilter,
    courses,
    errorMessage,
    filteredEnrollments,
    formState,
    handleSortChange,
    handleUpdateStatus,
    isLoading,
    isUpdatingStatus,
    loadEnrollments,
    onSelectEnrollment: selectEntity,
    searchText,
    selectedEnrollment,
    selectedEnrollmentId: selectedId,
    setBuyerFilter,
    setCourseFilter,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
    updateField,
  };
}
