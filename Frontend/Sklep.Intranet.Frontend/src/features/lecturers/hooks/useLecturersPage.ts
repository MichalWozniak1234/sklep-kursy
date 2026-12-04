import { useCallback, useEffect, useMemo, useState } from "react";
import { lecturerTitleApi } from "@/features/lecturer-titles/api/lecturerTitleApi";
import type { LecturerTitle } from "@/features/lecturer-titles/types/lecturerTitle";
import { lecturerApi } from "@/features/lecturers/api/lecturerApi";
import {
  getLecturersApiErrorMessage,
  getLecturerValidationResult,
  toCreateLecturerRequest,
  toLecturerFormState,
  toUpdateLecturerRequest,
} from "@/features/lecturers/mappers/lecturerMappers";
import type { Lecturer, LecturerListItem } from "@/features/lecturers/types/lecturer";
import {
  emptyLecturerFormState,
  initialLecturerFiltersState,
  numericLecturerSortKeys,
  type EditableLecturerField,
  type LecturerFormState,
  type LecturerSortKey,
} from "@/features/lecturers/types/lecturerForm";
import type { WorkerPickerItem } from "@/features/workers/types/workerPicker";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

export function useLecturersPage() {
  const [lecturers, setLecturers] = useState<LecturerListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedLecturer, setSelectedLecturer] = useState<Lecturer | null>(null);
  const [lecturerTitles, setLecturerTitles] = useState<LecturerTitle[]>([]);
  const [searchText, setSearchTextState] = useState(initialLecturerFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialLecturerFiltersState.searchText);
  const [firstNameText, setFirstNameTextState] = useState(
    initialLecturerFiltersState.firstNameText
  );
  const [debouncedFirstName, setDebouncedFirstName] = useState(
    initialLecturerFiltersState.firstNameText
  );
  const [lastNameText, setLastNameTextState] = useState(initialLecturerFiltersState.lastNameText);
  const [debouncedLastName, setDebouncedLastName] = useState(
    initialLecturerFiltersState.lastNameText
  );
  const [titleFilter, setTitleFilterState] = useState(
    initialLecturerFiltersState.lecturerTitleId
  );
  const [sortKey, setSortKey] = useState<LecturerSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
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
  } = useSelectedEntity<Lecturer, LecturerFormState, number>({
    emptyFormState: emptyLecturerFormState,
    getId: (lecturer) => lecturer.id,
    toFormState: toLecturerFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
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
  const setTitleFilter = useCallback(
    (value: string) => resetToFirstPage(() => setTitleFilterState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: LecturerSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" || numericLecturerSortKeys.includes(nextSortKey) ? "desc" : "asc"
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

  const loadLecturers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await lecturerApi.getLecturerList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        firstName: serverFirstName,
        lastName: serverLastName,
        lecturerTitleId: titleFilter === "" ? undefined : Number(titleFilter),
        sortKey,
        sortDirection,
      });
      setLecturers(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading lecturers:", error);
      setLecturers(emptyPagedResult<LecturerListItem>().items);
      setTotalCount(0);
      setErrorMessage("Nie udalo sie pobrac prowadzacych z API.");
    } finally {
      setIsLoading(false);
    }
  }, [
    page,
    serverFirstName,
    serverLastName,
    serverSearch,
    sortDirection,
    sortKey,
    titleFilter,
  ]);

  const loadLecturerTitles = useCallback(async () => {
    try {
      const data = await lecturerTitleApi.getAllLecturerTitles();
      setLecturerTitles(data);
    } catch (error) {
      console.error("Error while loading lecturer titles:", error);
      setErrorMessage("Nie udalo sie pobrac tytulow prowadzacych z API.");
    }
  }, []);

  useEffect(() => {
    void loadLecturers();
  }, [loadLecturers]);

  useEffect(() => {
    void loadLecturerTitles();
  }, [loadLecturerTitles]);

  const updateField = useCallback(
    <TField extends EditableLecturerField>(
      field: TField,
      value: LecturerFormState[TField]
    ) => {
      setFormState((currentFormState) => {
        const nextFormState: LecturerFormState = {
          ...currentFormState,
          [field]: value,
        };

        if (Object.keys(validationErrors).length > 0) {
          const validationResult = getLecturerValidationResult(nextFormState);
          setValidationErrors(validationResult.fieldErrors);
          setErrorMessage(validationResult.message);
        }

        return nextFormState;
      });
    },
    [setFormState, validationErrors]
  );

  const handleSelectLinkedWorker = useCallback(
    (worker: WorkerPickerItem | null) => {
      setFormState((current) => {
        if (!worker) {
          return {
            ...current,
            workerId: "",
            workerFullName: "",
          };
        }

        const nameParts = worker.fullName.trim().split(/\s+/);
        const firstName = nameParts[0] ?? "";
        const lastName = nameParts.slice(1).join(" ");

        return {
          ...current,
          workerId: String(worker.id),
          workerFullName: worker.fullName,
          firstName,
          lastName,
          email: worker.contactEmail,
          phoneNumber: worker.contactPhone,
        };
      });
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    if (selectedLecturer) {
      selectEntity(selectedLecturer);
      return;
    }

    resetSelection();
  }, [resetSelection, selectEntity, selectedLecturer]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    setSelectedLecturer(null);
    resetSelection(true);
  }, [resetSelection]);

  const handleSelectLecturer = useCallback(
    async (lecturer: LecturerListItem) => {
      setValidationErrors({});
      setErrorMessage("");

      try {
        const lecturerDetails = await lecturerApi.getLecturerFormById(lecturer.id);
        setSelectedLecturer(lecturerDetails);
        selectEntity(lecturerDetails);
      } catch (error) {
        console.error("Error while loading lecturer details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow prowadzacego z API.");
      }
    },
    [selectEntity]
  );

  const handleSave = useCallback(async () => {
    const validationResult = getLecturerValidationResult(formState);
    const isNewLecturer = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const { data: savedLecturer, wasSuccessful } = await executeCrudActionWithResult({
      action: isNewLecturer
        ? async () => lecturerApi.createLecturer(toCreateLecturerRequest(formState))
        : async () => lecturerApi.updateLecturer(toUpdateLecturerRequest(formState)),
      errorMessage: "Nie udalo sie zapisac prowadzacego.",
      getErrorMessage: (error) =>
        getLecturersApiErrorMessage(error, "Nie udalo sie zapisac prowadzacego."),
      logLabel: "saving lecturer",
      successMessage: "zapisano pomyslnie",
    });

    if (!wasSuccessful || !savedLecturer) {
      return;
    }

    setValidationErrors({});

    if (isNewLecturer) {
      setSortKey("id");
      setSortDirection("desc");
      setPage(1);
    }

    setSelectedLecturer(savedLecturer);
    selectEntity(savedLecturer);
    await loadLecturers();
  }, [executeCrudActionWithResult, formState, loadLecturers, selectEntity]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac tego prowadzacego?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => lecturerApi.deleteLecturer(formState.id!),
      errorMessage: "Nie udalo sie usunac prowadzacego.",
      getErrorMessage: (error) =>
        getLecturersApiErrorMessage(error, "Nie udalo sie usunac prowadzacego."),
      logLabel: "deleting lecturer",
    });

    if (wasDeleted) {
      setSelectedLecturer(null);
      resetSelection();
      await loadLecturers();
    }
  }, [executeCrudAction, formState.id, loadLecturers, resetSelection]);

  return {
    errorMessage,
    successMessage,
    filteredLecturers: lecturers,
    firstNameText,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    handleSelectLinkedWorker,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    lastNameText,
    lecturerTitles,
    loadLecturers,
    onSelectLecturer: handleSelectLecturer,
    page,
    searchText,
    selectedLecturerId: selectedId,
    setFirstNameText,
    setLastNameText,
    setPage,
    setSearchText,
    setTitleFilter,
    sortDirection,
    sortKey,
    titleFilter,
    totalCount,
    updateField,
    validationErrors,
  };
}
