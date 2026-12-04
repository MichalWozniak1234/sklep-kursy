import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { studyPlanApi } from "@/features/study-plans/api/studyPlanApi";
import {
  getStudyPlansApiErrorMessage,
  toCreateStudyPlanRequest,
  toStudyPlanFormState,
  toUpdateStudyPlanRequest,
} from "@/features/study-plans/mappers/studyPlanMappers";
import type { StudyPlan, StudyPlanListItem } from "@/features/study-plans/types/studyPlan";
import {
  emptyStudyPlanFormState,
  numericStudyPlanSortKeys,
  type EditableStudyPlanField,
  type StudyPlanFormState,
  type StudyPlanSortKey,
} from "@/features/study-plans/types/studyPlanForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

export function useStudyPlansPage() {
  const [plans, setPlans] = useState<StudyPlanListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedPlanDetails, setSelectedPlanDetails] = useState<StudyPlan | null>(null);
  const [searchText, setSearchTextState] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [typeFilter, setTypeFilterState] = useState("");
  const [sortKey, setSortKey] = useState<StudyPlanSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const lastSyncedPlanIdRef = useRef<number | null>(null);

  const {
    formState,
    isCreating,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<StudyPlanListItem, StudyPlanFormState, number>({
    emptyFormState: emptyStudyPlanFormState,
    getId: (plan) => plan.id,
    toFormState: toStudyPlanFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage,
  );

  const setSearchText = useCallback((value: string) => {
    setSearchTextState(value);
  }, []);

  const setTypeFilter = useCallback((value: string) => {
    setTypeFilterState(value);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((nextSortKey: StudyPlanSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" || numericStudyPlanSortKeys.includes(nextSortKey) ? "desc" : "asc",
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

  const loadPlanDetails = useCallback(async (planId: number) => {
    setIsLoadingDetails(true);
    try {
      const details = await studyPlanApi.getById(planId);
      setSelectedPlanDetails(details);
      return details;
    } catch {
      setErrorMessage("Nie udało się pobrać szczegółów planu.");
      return null;
    } finally {
      setIsLoadingDetails(false);
    }
  }, []);

  const loadPlans = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const data = await studyPlanApi.getList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        type: typeFilter ? Number(typeFilter) : undefined,
        sortKey,
        sortDirection,
      });
      setPlans(data.items);
      setTotalCount(data.totalCount);
    } catch {
      setPlans(emptyPagedResult<StudyPlanListItem>().items);
      setTotalCount(0);
      setErrorMessage("Nie udało się pobrać planów studiów.");
    } finally {
      setIsLoading(false);
    }
  }, [page, serverSearch, sortDirection, sortKey, typeFilter]);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    if (selectedId && !isCreating) {
      void loadPlanDetails(selectedId);
    } else {
      setSelectedPlanDetails(null);
    }
  }, [selectedId, isCreating, loadPlanDetails]);

  useEffect(() => {
    if (isCreating || !selectedPlanDetails || selectedPlanDetails.id !== selectedId) {
      return;
    }

    if (lastSyncedPlanIdRef.current === selectedId) {
      return;
    }

    setFormState(toStudyPlanFormState(selectedPlanDetails));
    lastSyncedPlanIdRef.current = selectedId;
  }, [isCreating, selectedId, selectedPlanDetails, setFormState]);

  const updateField = useCallback(
    <TField extends EditableStudyPlanField>(field: TField, value: StudyPlanFormState[TField]) => {
      setFormState((current) => ({ ...current, [field]: value }));
    },
    [setFormState],
  );

  const updateSpecializations = useCallback(
    (values: string[]) => {
      setFormState((current) => ({ ...current, specializationIds: values }));
    },
    [setFormState],
  );

  const handleCancel = useCallback(() => {
    if (!isCreating && selectedPlanDetails && selectedPlanDetails.id === selectedId) {
      setFormState(toStudyPlanFormState(selectedPlanDetails));
      return;
    }

    resetSelection();
  }, [isCreating, resetSelection, selectedId, selectedPlanDetails, setFormState]);

  const handleCreate = useCallback(() => {
    lastSyncedPlanIdRef.current = null;
    resetSelection(true);
    setSelectedPlanDetails(null);
  }, [resetSelection]);

  const handleSelectPlan = useCallback(
    (plan: StudyPlanListItem) => {
      lastSyncedPlanIdRef.current = null;
      selectEntity(plan);
    },
    [selectEntity],
  );

  const handleSave = useCallback(async () => {
    if (!formState.name.trim() || !formState.code.trim()) {
      setErrorMessage("Nazwa i kod planu są wymagane.");
      return;
    }

    const isCreatingNow = formState.id === null;
    const saveResult = await executeCrudActionWithResult({
      action: async () =>
        formState.id === null
          ? studyPlanApi.create(toCreateStudyPlanRequest(formState))
          : studyPlanApi.update(toUpdateStudyPlanRequest(formState)),
      errorMessage: "Nie udało się zapisać planu studiów.",
      getErrorMessage: (error) =>
        getStudyPlansApiErrorMessage(error, "Nie udało się zapisać planu studiów."),
      logLabel: "saving study plan",
      successMessage: "zapisano pomyślnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const saved = saveResult.data;
      setSelectedPlanDetails(saved);
      setFormState(toStudyPlanFormState(saved));
      lastSyncedPlanIdRef.current = saved.id;
      if (isCreatingNow) {
        setSortKey("id");
        setSortDirection("desc");
        setPage(1);
        selectEntity(saved);
      }
      await loadPlans();
    }
  }, [executeCrudActionWithResult, formState, loadPlans, selectEntity, setFormState]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) return;
    if (!window.confirm("Czy na pewno chcesz usunąć ten plan studiów?")) return;

    const wasDeleted = await executeCrudAction({
      action: async () => studyPlanApi.delete(formState.id!),
      errorMessage: "Nie udało się usunąć planu.",
      logLabel: "deleting study plan",
    });

    if (wasDeleted) {
      setSelectedPlanDetails(null);
      resetSelection();
      await loadPlans();
    }
  }, [executeCrudAction, formState.id, loadPlans, resetSelection]);

  const refreshDetails = useCallback(async () => {
    if (formState.id) {
      await loadPlanDetails(formState.id);
    }
  }, [formState.id, loadPlanDetails]);

  const handleExtrasError = useCallback((message: string) => {
    setErrorMessage(message);
    setSuccessMessage("");
  }, []);

  return {
    errorMessage,
    successMessage,
    filteredPlans: plans,
    formState,
    selectedPlanDetails,
    isLoadingDetails,
    handleCancel,
    handleCreate,
    handleDelete,
    handleExtrasError,
    handleSave,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    loadPlans,
    onSelectPlan: handleSelectPlan,
    page,
    refreshDetails,
    searchText,
    selectedPlanId: selectedId,
    setPage,
    setSearchText,
    setTypeFilter,
    sortDirection,
    sortKey,
    totalCount,
    typeFilter,
    updateField,
    updateSpecializations,
  };
}
