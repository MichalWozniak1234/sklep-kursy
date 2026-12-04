import { useCallback, useEffect, useMemo, useState } from "react";
import { semesterApi } from "@/features/semesters/api/semesterApi";
import { enrollmentApi } from "@/features/enrollments/api/enrollmentApi";
import {
  getEnrollmentsApiErrorMessage,
  toEnrollmentStatusFormState,
  toUpdateEnrollmentStatusRequest,
} from "@/features/enrollments/mappers/enrollmentMappers";
import type { Enrollment, EnrollmentListItem } from "@/features/enrollments/types/enrollment";
import {
  emptyEnrollmentStatusFormState,
  initialEnrollmentFiltersState,
  numericEnrollmentSortKeys,
  type EditableEnrollmentStatusField,
  type EnrollmentSortDirection,
  type EnrollmentSortKey,
  type EnrollmentStatusFormState,
} from "@/features/enrollments/types/enrollmentForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { DEFAULT_PAGE_SIZE, emptyPagedResult } from "@/types/paging";

const MIN_SEARCH_LENGTH = 3;

function toServerSearch(value: string) {
  const trimmed = value.trim();
  return trimmed.length >= MIN_SEARCH_LENGTH ? trimmed : undefined;
}

export function useEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<EnrollmentListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const [semesters, setSemesters] = useState<string[]>([]);
  const [searchText, setSearchTextState] = useState(initialEnrollmentFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialEnrollmentFiltersState.searchText);
  const [statusFilter, setStatusFilterState] = useState(
    initialEnrollmentFiltersState.statusFilter
  );
  const [buyerFilter, setBuyerFilterState] = useState(
    initialEnrollmentFiltersState.buyerFilter
  );
  const [subjectFilter, setSubjectFilterState] = useState(
    initialEnrollmentFiltersState.subjectFilter
  );
  const [semesterFilter, setSemesterFilterState] = useState(
    initialEnrollmentFiltersState.semesterFilter
  );
  const [sortKey, setSortKey] = useState<EnrollmentSortKey>("id");
  const [sortDirection, setSortDirection] = useState<EnrollmentSortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const {
    formState,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<Enrollment, EnrollmentStatusFormState, number>({
    emptyFormState: emptyEnrollmentStatusFormState,
    getId: (enrollment) => enrollment.id,
    toFormState: toEnrollmentStatusFormState,
  });

  const { isSaving: isUpdatingStatus, executeCrudAction } = useCrudActions(setErrorMessage);

  const resetToFirstPage = useCallback((update: () => void) => {
    update();
    setPage(1);
  }, []);

  const setStatusFilter = useCallback(
    (value: string) => resetToFirstPage(() => setStatusFilterState(value)),
    [resetToFirstPage]
  );
  const setBuyerFilter = useCallback(
    (value: string) => resetToFirstPage(() => setBuyerFilterState(value)),
    [resetToFirstPage]
  );
  const setSubjectFilter = useCallback(
    (value: string) => resetToFirstPage(() => setSubjectFilterState(value)),
    [resetToFirstPage]
  );
  const setSemesterFilter = useCallback(
    (value: string) => resetToFirstPage(() => setSemesterFilterState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: EnrollmentSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" || numericEnrollmentSortKeys.includes(nextSortKey) ? "desc" : "asc"
      );
      return nextSortKey;
    });
    setPage(1);
  }, []);

  const setSearchText = useCallback((value: string) => {
    setSearchTextState(value);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchText]);

  const serverSearch = useMemo(() => toServerSearch(debouncedSearch), [debouncedSearch]);

  const loadEnrollments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await enrollmentApi.getEnrollmentList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        status: statusFilter === "" ? undefined : Number(statusFilter),
        buyerProfileId: buyerFilter === "" ? undefined : Number(buyerFilter),
        subjectId: subjectFilter === "" ? undefined : Number(subjectFilter),
        semesterName: semesterFilter || undefined,
        sortKey,
        sortDirection,
      });
      setEnrollments(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading enrollments:", error);
      setEnrollments(emptyPagedResult<EnrollmentListItem>().items);
      setTotalCount(0);
      setErrorMessage(
        getEnrollmentsApiErrorMessage(error, "Nie udało się pobrać zapisów z API.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    buyerFilter,
    page,
    semesterFilter,
    serverSearch,
    sortDirection,
    sortKey,
    statusFilter,
    subjectFilter,
  ]);

  const loadReferenceData = useCallback(async () => {
    try {
      const data = await semesterApi.getAllSemesters();
      setSemesters(
        data
          .map((item) => item.name.trim())
          .filter((name) => name.length > 0)
          .sort((left, right) => left.localeCompare(right))
      );
    } catch (error) {
      console.error("Error while loading semesters:", error);
    }
  }, []);

  useEffect(() => {
    void loadEnrollments();
  }, [loadEnrollments]);

  useEffect(() => {
    void loadReferenceData();
  }, [loadReferenceData]);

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
      const enrollmentDetails = await enrollmentApi.getEnrollmentFormById(formState.id);
      setSelectedEnrollment(enrollmentDetails);
      selectEntity(enrollmentDetails);
    }
  }, [executeCrudAction, formState, loadEnrollments, selectEntity]);

  const handleSelectEnrollment = useCallback(
    async (enrollment: EnrollmentListItem) => {
      setErrorMessage("");

      try {
        const enrollmentDetails = await enrollmentApi.getEnrollmentFormById(enrollment.id);
        setSelectedEnrollment(enrollmentDetails);
        selectEntity(enrollmentDetails);
      } catch (error) {
        console.error("Error while loading enrollment details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow zapisu z API.");
      }
    },
    [selectEntity]
  );

  return {
    buyerFilter,
    semesterFilter,
    semesters,
    subjectFilter,
    errorMessage,
    filteredEnrollments: enrollments,
    formState,
    handleSortChange,
    handleUpdateStatus,
    isLoading,
    isUpdatingStatus,
    loadEnrollments,
    onSelectEnrollment: handleSelectEnrollment,
    page,
    searchText,
    selectedEnrollment,
    selectedEnrollmentId: selectedId,
    setBuyerFilter,
    setPage,
    setSemesterFilter,
    setSubjectFilter,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
    totalCount,
    updateField,
  };
}
