import { useCallback, useEffect, useRef, useState } from "react";
import { studyPlanApi } from "@/features/study-plans/api/studyPlanApi";
import {
  getStudyPlansApiErrorMessage,
  toCreateStudyPlanRequest,
  toStudyPlanFormState,
  toStudyPlanListItem,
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
import { useSortableList } from "@/hooks/useSortableList";

const sortComparators: Record<StudyPlanSortKey, (left: StudyPlanListItem, right: StudyPlanListItem) => number> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
  code: (left, right) => left.code.localeCompare(right.code),
  type: (left, right) => left.type - right.type,
  semesterCount: (left, right) => left.semesterCount - right.semesterCount,
};

export function useStudyPlansPage() {
  const [plans, setPlans] = useState<StudyPlanListItem[]>([]);
  const [selectedPlanDetails, setSelectedPlanDetails] = useState<StudyPlan | null>(null);
  const [searchText, setSearchText] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);
  const lastSyncedPlanIdRef = useRef<number | null>(null);

  const {
    formState,
    isCreating,
    restoreFormState,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<StudyPlanListItem, StudyPlanFormState, number>({
    emptyFormState: emptyStudyPlanFormState,
    getId: (plan) => plan.id,
    toFormState: toStudyPlanFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage,
  );

  const filterPlan = useCallback(
    (plan: StudyPlanListItem) => {
      const normalizedSearch = searchText.toLowerCase();
      const matchesText =
        !normalizedSearch ||
        plan.name.toLowerCase().includes(normalizedSearch) ||
        plan.code.toLowerCase().includes(normalizedSearch);
      const matchesType = !typeFilter || plan.type === Number(typeFilter);
      return matchesText && matchesType;
    },
    [searchText, typeFilter],
  );

  const {
    items: filteredPlans,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<StudyPlanListItem, StudyPlanSortKey>({
    compareMap: sortComparators,
    filterItem: filterPlan,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: plans,
    numericKeys: numericStudyPlanSortKeys,
  });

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
      const data = await studyPlanApi.getAll();
      setPlans(data);
      const stillSelected = syncSelection(data);
      if (stillSelected) {
        lastSyncedPlanIdRef.current = null;
        await loadPlanDetails(stillSelected.id);
      }
      return data;
    } catch {
      setErrorMessage("Nie udało się pobrać planów studiów.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [loadPlanDetails, syncSelection]);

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

    restoreFormState(plans);
  }, [isCreating, plans, restoreFormState, selectedId, selectedPlanDetails, setFormState]);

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
      const listItem = toStudyPlanListItem(saved);
      setPlans((current) =>
        isCreatingNow
          ? [listItem, ...current]
          : current.map((plan) => (plan.id === saved.id ? listItem : plan)),
      );
      setSelectedPlanDetails(saved);
      setFormState(toStudyPlanFormState(saved));
      lastSyncedPlanIdRef.current = saved.id;
      if (isCreatingNow) {
        selectEntity(saved as unknown as StudyPlanListItem);
        setSort("id", "desc");
        setTableResetToFirstPageKey((key) => key + 1);
      }
    }
  }, [executeCrudActionWithResult, formState, selectEntity, setFormState, setSort]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) return;
    if (!window.confirm("Czy na pewno chcesz usunąć ten plan studiów?")) return;

    const wasDeleted = await executeCrudAction({
      action: async () => studyPlanApi.delete(formState.id!),
      errorMessage: "Nie udało się usunąć planu.",
      logLabel: "deleting study plan",
    });

    if (wasDeleted) {
      await loadPlans();
      setSelectedPlanDetails(null);
    }
  }, [executeCrudAction, formState.id, loadPlans]);

  const refreshDetails = useCallback(async () => {
    if (formState.id) {
      const details = await loadPlanDetails(formState.id);
      if (details) {
        setPlans((current) => current.map((plan) => (plan.id === details.id ? details : plan)));
      }
    }
  }, [formState.id, loadPlanDetails]);

  const handleExtrasError = useCallback((message: string) => {
    setErrorMessage(message);
    setSuccessMessage("");
  }, []);

  return {
    errorMessage,
    successMessage,
    filteredPlans,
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
    refreshDetails,
    searchText,
    selectedPlanId: selectedId,
    setSearchText,
    setTypeFilter,
    sortDirection,
    sortKey,
    tableResetToFirstPageKey,
    typeFilter,
    updateField,
    updateSpecializations,
  };
}
