import { useCallback, useEffect, useState } from "react";
import { departmentApi } from "@/features/departments/api/departmentApi";
import type { Department } from "@/features/departments/types/department";
import { jobPositionApi } from "@/features/job-positions/api/jobPositionApi";
import type { JobPosition } from "@/features/job-positions/types/jobPosition";
import { workerApi } from "@/features/workers/api/workerApi";
import {
  getWorkerValidationResult,
  getWorkersApiErrorMessage,
  toCreateWorkerRequest,
  toWorkerFormState,
  toWorkerListItem,
  toUpdateWorkerRequest,
} from "@/features/workers/mappers/workerMappers";
import type { Worker, WorkerListItem } from "@/features/workers/types/worker";
import {
  emptyWorkerFormState,
  initialWorkerFiltersState,
  numericWorkerSortKeys,
  type EditableWorkerField,
  type WorkerFormState,
  type WorkerSortKey,
} from "@/features/workers/types/workerForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const workerSortComparators: Record<
  WorkerSortKey,
  (left: WorkerListItem, right: WorkerListItem) => number
> = {
  id: (left, right) => left.id - right.id,
  firstName: (left, right) => left.firstName.localeCompare(right.firstName),
  lastName: (left, right) => left.lastName.localeCompare(right.lastName),
  contactEmail: (left, right) => left.contactEmail.localeCompare(right.contactEmail),
  departmentName: (left, right) => left.departmentName.localeCompare(right.departmentName),
  jobPositionName: (left, right) => left.jobPositionName.localeCompare(right.jobPositionName),
  fullName: (left, right) => left.fullName.localeCompare(right.fullName),
};

export function useWorkersPage() {
  const [workers, setWorkers] = useState<WorkerListItem[]>([]);
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [jobPositions, setJobPositions] = useState<JobPosition[]>([]);
  const [searchText, setSearchText] = useState(initialWorkerFiltersState.searchText);
  const [firstNameText, setFirstNameText] = useState(initialWorkerFiltersState.firstNameText);
  const [lastNameText, setLastNameText] = useState(initialWorkerFiltersState.lastNameText);
  const [departmentFilter, setDepartmentFilter] = useState(initialWorkerFiltersState.departmentId);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreatingPortalAccount, setIsCreatingPortalAccount] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const {
    formState,
    isCreating,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<Worker, WorkerFormState, number>({
    emptyFormState: emptyWorkerFormState,
    getId: (worker) => worker.id,
    toFormState: toWorkerFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const filterWorker = useCallback(
    (worker: WorkerListItem) => {
      const matchesText = worker.fullName.toLowerCase().includes(searchText.toLowerCase());
      const matchesFirstName = worker.firstName
        .toLowerCase()
        .includes(firstNameText.toLowerCase());
      const matchesLastName = worker.lastName.toLowerCase().includes(lastNameText.toLowerCase());
      const matchesDepartment =
        !departmentFilter || String(worker.departmentId) === departmentFilter;

      return matchesText && matchesFirstName && matchesLastName && matchesDepartment;
    },
    [departmentFilter, firstNameText, lastNameText, searchText]
  );

  const {
    items: filteredWorkers,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<WorkerListItem, WorkerSortKey>({
    compareMap: workerSortComparators,
    filterItem: filterWorker,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: workers,
    numericKeys: numericWorkerSortKeys,
  });

  const loadWorkers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await workerApi.getWorkerList();
      setWorkers(data);
      return data;
    } catch (error) {
      console.error("Error while loading workers:", error);
      setErrorMessage("Nie udalo sie pobrac pracownikow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadDictionaries = useCallback(async () => {
    try {
      const [departmentsData, jobPositionsData] = await Promise.all([
        departmentApi.getAllDepartments(),
        jobPositionApi.getAllJobPositions(),
      ]);
      setDepartments(departmentsData);
      setJobPositions(jobPositionsData);
    } catch (error) {
      console.error("Error while loading worker dictionaries:", error);
      setErrorMessage("Nie udalo sie pobrac slownikow HR.");
    }
  }, []);

  useEffect(() => {
    void loadWorkers();
    void loadDictionaries();
  }, [loadDictionaries, loadWorkers]);

  const updateField = useCallback(
    <TField extends EditableWorkerField>(field: TField, value: WorkerFormState[TField]) => {
      setFormState((current) => ({ ...current, [field]: value }));
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    if (selectedWorker) {
      selectEntity(selectedWorker);
      return;
    }

    resetSelection();
  }, [resetSelection, selectEntity, selectedWorker]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    setSelectedWorker(null);
    resetSelection(true);
  }, [resetSelection]);

  const handleSelectWorker = useCallback(
    async (worker: WorkerListItem) => {
      setValidationErrors({});
      setErrorMessage("");

      try {
        const workerDetails = await workerApi.getWorkerFormById(worker.id);
        setSelectedWorker(workerDetails);
        selectEntity(workerDetails);
      } catch (error) {
        console.error("Error while loading worker details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow pracownika z API.");
      }
    },
    [selectEntity]
  );

  const handleSave = useCallback(async () => {
    const validationResult = getWorkerValidationResult(formState);
    const isNewWorker = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const { data: savedWorker, wasSuccessful } = await executeCrudActionWithResult({
      action: isNewWorker
        ? async () => workerApi.createWorker(toCreateWorkerRequest(formState))
        : async () => workerApi.updateWorker(toUpdateWorkerRequest(formState)),
      errorMessage: "Nie udalo sie zapisac pracownika.",
      getErrorMessage: (error) =>
        getWorkersApiErrorMessage(error, "Nie udalo sie zapisac pracownika."),
      logLabel: "saving worker",
      successMessage: "zapisano pomyslnie",
    });

    if (!wasSuccessful || !savedWorker) {
      return;
    }

    setValidationErrors({});
    const savedWorkerListItem = toWorkerListItem(savedWorker);
    setWorkers((currentWorkers) =>
      isNewWorker
        ? [
            savedWorkerListItem,
            ...currentWorkers.filter((worker) => worker.id !== savedWorker.id),
          ]
        : currentWorkers.map((worker) =>
            worker.id === savedWorker.id ? savedWorkerListItem : worker
          )
    );

    if (isNewWorker) {
      setSort("id", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
    }

    setSelectedWorker(savedWorker);
    selectEntity(savedWorker);
  }, [executeCrudActionWithResult, formState, selectEntity, setSort]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac tego pracownika?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => workerApi.deleteWorker(formState.id!),
      errorMessage: "Nie udalo sie usunac pracownika.",
      getErrorMessage: (error) =>
        getWorkersApiErrorMessage(error, "Nie udalo sie usunac pracownika."),
      logLabel: "deleting worker",
    });

    if (wasDeleted) {
      setSelectedWorker(null);
      resetSelection();
      await loadWorkers();
    }
  }, [executeCrudAction, formState.id, loadWorkers, resetSelection]);

  const handleCreatePortalAccount = useCallback(async () => {
    if (formState.id === null || formState.hasPortalAccount) {
      return;
    }

    const confirmed = window.confirm(
      "Utworz konto portalu dla tego pracownika? Mail uczelniany zostanie wygenerowany automatycznie."
    );
    if (!confirmed) {
      return;
    }

    setIsCreatingPortalAccount(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const result = await workerApi.createPortalAccount(formState.id);
      const savedWorkerListItem = toWorkerListItem(result.worker);

      setWorkers((currentWorkers) =>
        currentWorkers.map((worker) =>
          worker.id === result.worker.id ? savedWorkerListItem : worker
        )
      );
      setSelectedWorker(result.worker);
      selectEntity(result.worker);
      setSuccessMessage(
        `Konto portalu utworzone. Mail uczelniany: ${result.institutionalEmail}. Haslo tymczasowe: ${result.temporaryPassword}`
      );
    } catch (error) {
      setErrorMessage(getWorkersApiErrorMessage(error, "Nie udalo sie utworzyc konta portalu."));
    } finally {
      setIsCreatingPortalAccount(false);
    }
  }, [formState.id, formState.hasPortalAccount, selectEntity]);

  return {
    departments,
    departmentFilter,
    errorMessage,
    filteredWorkers,
    firstNameText,
    formState,
    handleCancel,
    handleCreate,
    handleCreatePortalAccount,
    handleDelete,
    handleSave,
    handleSortChange,
    isCreating,
    isCreatingPortalAccount,
    isLoading,
    isSaving,
    jobPositions,
    lastNameText,
    loadWorkers,
    onSelectWorker: handleSelectWorker,
    searchText,
    selectedWorkerId: selectedId,
    setDepartmentFilter,
    setFirstNameText,
    setLastNameText,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
