import { useCallback, useEffect, useMemo, useState } from "react";
import { departmentApi } from "@/features/departments/api/departmentApi";
import type { Department } from "@/features/departments/types/department";
import {
  canAssignPortalFunctions,
  canEditWorkerHrData,
} from "@/features/auth/intranetModuleAccess";
import { loadStoredAuthSession } from "@/features/auth/utils/authStorage";
import { jobPositionApi } from "@/features/job-positions/api/jobPositionApi";
import type { JobPosition } from "@/features/job-positions/types/jobPosition";
import { portalFunctionApi } from "@/features/portal-functions/api/portalFunctionApi";
import type { PortalFunction } from "@/features/portal-functions/types/portalFunction";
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
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

export function useWorkersPage() {
  const [workers, setWorkers] = useState<WorkerListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [jobPositions, setJobPositions] = useState<JobPosition[]>([]);
  const [portalFunctions, setPortalFunctions] = useState<PortalFunction[]>([]);
  const [isSavingPortalFunctions, setIsSavingPortalFunctions] = useState(false);
  const [searchText, setSearchTextState] = useState(initialWorkerFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialWorkerFiltersState.searchText);
  const [firstNameText, setFirstNameTextState] = useState(initialWorkerFiltersState.firstNameText);
  const [debouncedFirstName, setDebouncedFirstName] = useState(initialWorkerFiltersState.firstNameText);
  const [lastNameText, setLastNameTextState] = useState(initialWorkerFiltersState.lastNameText);
  const [debouncedLastName, setDebouncedLastName] = useState(initialWorkerFiltersState.lastNameText);
  const [departmentFilter, setDepartmentFilterState] = useState(
    initialWorkerFiltersState.departmentId
  );
  const [sortKey, setSortKey] = useState<WorkerSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [isCreatingPortalAccount, setIsCreatingPortalAccount] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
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

  const currentUserRoles = loadStoredAuthSession()?.user.roles ?? [];
  const canEditWorkerHr = useMemo(
    () => canEditWorkerHrData(currentUserRoles),
    [currentUserRoles]
  );
  const canAssignFunctions = useMemo(
    () => canAssignPortalFunctions(currentUserRoles),
    [currentUserRoles]
  );

  const resetToFirstPage = useCallback((update: () => void) => {
    update();
    setPage(1);
  }, []);

  const setSearchText = useCallback((value: string) => {
    setSearchTextState(value);
  }, []);
  const setFirstNameText = useCallback((value: string) => {
    setFirstNameTextState(value);
  }, []);
  const setLastNameText = useCallback((value: string) => {
    setLastNameTextState(value);
  }, []);
  const setDepartmentFilter = useCallback(
    (value: string) => resetToFirstPage(() => setDepartmentFilterState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: WorkerSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" || numericWorkerSortKeys.includes(nextSortKey) ? "desc" : "asc"
      );
      return nextSortKey;
    });
    setPage(1);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchText);
      setDebouncedFirstName(firstNameText);
      setDebouncedLastName(lastNameText);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [firstNameText, lastNameText, searchText]);

  const serverSearch = useMemo(() => toServerSearch(debouncedSearch), [debouncedSearch]);
  const serverFirstName = useMemo(() => {
    const trimmed = debouncedFirstName.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }, [debouncedFirstName]);
  const serverLastName = useMemo(() => {
    const trimmed = debouncedLastName.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }, [debouncedLastName]);

  const loadWorkers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await workerApi.getWorkerList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        firstName: serverFirstName,
        lastName: serverLastName,
        departmentId: departmentFilter === "" ? undefined : Number(departmentFilter),
        sortKey,
        sortDirection,
      });
      setWorkers(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading workers:", error);
      setWorkers(emptyPagedResult<WorkerListItem>().items);
      setTotalCount(0);
      setErrorMessage("Nie udalo sie pobrac pracownikow z API.");
    } finally {
      setIsLoading(false);
    }
  }, [
    departmentFilter,
    page,
    serverFirstName,
    serverLastName,
    serverSearch,
    sortDirection,
    sortKey,
  ]);

  const loadDictionaries = useCallback(async () => {
    try {
      const requests: Promise<unknown>[] = [
        departmentApi.getAllDepartments(),
        jobPositionApi.getAllJobPositions(),
      ];

      if (canAssignFunctions) {
        requests.push(portalFunctionApi.getAll());
      }

      const results = await Promise.all(requests);
      setDepartments(results[0] as Department[]);
      setJobPositions(results[1] as JobPosition[]);

      if (canAssignFunctions) {
        setPortalFunctions(results[2] as PortalFunction[]);
      }
    } catch (error) {
      console.error("Error while loading worker dictionaries:", error);
      setErrorMessage("Nie udalo sie pobrac slownikow HR.");
    }
  }, [canAssignFunctions]);

  useEffect(() => {
    void loadWorkers();
  }, [loadWorkers]);

  useEffect(() => {
    void loadDictionaries();
  }, [loadDictionaries]);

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
    if (!canEditWorkerHr) {
      return;
    }

    setValidationErrors({});
    setSelectedWorker(null);
    resetSelection(true);
  }, [canEditWorkerHr, resetSelection]);

  const togglePortalFunction = useCallback(
    (portalFunctionId: string, checked: boolean) => {
      setFormState((current) => {
        const nextIds = checked
          ? [...new Set([...current.portalFunctionIds, portalFunctionId])]
          : current.portalFunctionIds.filter((id) => id !== portalFunctionId);

        return {
          ...current,
          portalFunctionIds: nextIds,
        };
      });
    },
    [setFormState]
  );

  const handleSavePortalFunctions = useCallback(async () => {
    if (formState.id === null || !canAssignFunctions) {
      return;
    }

    setIsSavingPortalFunctions(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const savedWorker = await workerApi.updatePortalFunctions(
        formState.id,
        formState.portalFunctionIds.map(Number)
      );
      setSelectedWorker(savedWorker);
      selectEntity(savedWorker);
      setSuccessMessage("Funkcje portalu zapisano pomyslnie.");
    } catch (error) {
      console.error("Error while saving worker portal functions:", error);
      setErrorMessage(
        getWorkersApiErrorMessage(error, "Nie udalo sie zapisac funkcji portalu.")
      );
    } finally {
      setIsSavingPortalFunctions(false);
    }
  }, [canAssignFunctions, formState.id, formState.portalFunctionIds, selectEntity]);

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
    if (!canEditWorkerHr) {
      return;
    }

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

    if (isNewWorker) {
      setSortKey("id");
      setSortDirection("desc");
      setPage(1);
    }

    setSelectedWorker(savedWorker);
    selectEntity(savedWorker);
    await loadWorkers();
  }, [canEditWorkerHr, executeCrudActionWithResult, formState, loadWorkers, selectEntity]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null || !canEditWorkerHr) {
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
  }, [canEditWorkerHr, executeCrudAction, formState.id, loadWorkers, resetSelection]);

  const handleCreatePortalAccount = useCallback(async () => {
    if (formState.id === null || formState.hasPortalAccount || !canEditWorkerHr) {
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
      setWorkers((currentWorkers) =>
        currentWorkers.map((worker) =>
          worker.id === result.worker.id ? toWorkerListItem(result.worker) : worker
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
  }, [canEditWorkerHr, formState.id, formState.hasPortalAccount, selectEntity]);

  return {
    canAssignPortalFunctions: canAssignFunctions,
    canEditWorkerHr,
    departments,
    departmentFilter,
    errorMessage,
    filteredWorkers: workers,
    firstNameText,
    formState,
    handleCancel,
    handleCreate,
    handleCreatePortalAccount,
    handleDelete,
    handleSave,
    handleSavePortalFunctions,
    handleSortChange,
    isCreating,
    isCreatingPortalAccount,
    isLoading,
    isSaving,
    isSavingPortalFunctions,
    jobPositions,
    lastNameText,
    loadWorkers,
    onSelectWorker: handleSelectWorker,
    page,
    portalFunctions,
    searchText,
    selectedWorkerId: selectedId,
    setDepartmentFilter,
    setFirstNameText,
    setLastNameText,
    setPage,
    setSearchText,
    sortDirection,
    sortKey,
    successMessage,
    togglePortalFunction,
    totalCount,
    updateField,
    validationErrors,
  };
}
