import { useCallback, useEffect, useMemo, useState } from "react";
import { buyerApi } from "@/features/buyers/api/buyerApi";
import type { BuyerPickerItem } from "@/features/buyers/types/buyer";
import { subjectApi } from "@/features/subjects/api/subjectApi";
import type { SubjectListItem } from "@/features/subjects/types/subject";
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
  subjectCode: (left, right) => left.subjectCode.localeCompare(right.subjectCode),
  subjectTitle: (left, right) => left.subjectTitle.localeCompare(right.subjectTitle),
  semesterName: (left, right) => left.semesterName.localeCompare(right.semesterName),
  statusLabel: (left, right) => left.statusLabel.localeCompare(right.statusLabel),
  progressPercentage: (left, right) => left.progressPercentage - right.progressPercentage,
};

export function useEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [buyers, setBuyers] = useState<BuyerPickerItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectListItem[]>([]);
  const [searchText, setSearchText] = useState(
    initialEnrollmentFiltersState.searchText
  );
  const [statusFilter, setStatusFilter] = useState(
    initialEnrollmentFiltersState.statusFilter
  );
  const [buyerFilter, setBuyerFilter] = useState(
    initialEnrollmentFiltersState.buyerFilter
  );
  const [subjectFilter, setSubjectFilter] = useState(
    initialEnrollmentFiltersState.subjectFilter
  );
  const [semesterFilter, setSemesterFilter] = useState(
    initialEnrollmentFiltersState.semesterFilter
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
        enrollment.subjectCode,
        enrollment.subjectTitle,
        enrollment.subjectCode,
        enrollment.semesterName,
        enrollment.orderNumber,
        enrollment.statusLabel,
      ]
        .join(" ")
        .toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || enrollment.status === Number(statusFilter);
      const matchesBuyer = !buyerFilter || enrollment.buyerProfileId === Number(buyerFilter);
      const matchesSubject = !subjectFilter || enrollment.subjectId === Number(subjectFilter);
      const matchesSemester = !semesterFilter || enrollment.semesterName === semesterFilter;

      return matchesText && matchesStatus && matchesBuyer && matchesSubject && matchesSemester;
    },
    [buyerFilter, searchText, semesterFilter, statusFilter, subjectFilter]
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
    const [buyersResult, subjectsResult] = await Promise.allSettled([
      buyerApi.getBuyerPickerItems(),
      subjectApi.getSubjectList(),
    ]);

    if (buyersResult.status === "fulfilled") {
      setBuyers(buyersResult.value);
    } else {
      console.error("Error while loading buyers:", buyersResult.reason);
      setErrorMessage("Nie udało się pobrać kupujących z API.");
    }

    if (subjectsResult.status === "fulfilled") {
      setSubjects(subjectsResult.value);
    } else {
      console.error("Error while loading subjects:", subjectsResult.reason);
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
  const semesters = useMemo(
    () =>
      Array.from(
        new Set(
          enrollments
            .map((enrollment) => enrollment.semesterName.trim())
            .filter((semesterName) => semesterName.length > 0)
        )
      ).sort((left, right) => left.localeCompare(right)),
    [enrollments]
  );

  return {
    buyers,
    buyerFilter,
    semesterFilter,
    semesters,
    subjectFilter,
    subjects,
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
    setSemesterFilter,
    setSubjectFilter,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
    updateField,
  };
}

