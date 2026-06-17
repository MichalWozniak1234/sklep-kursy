import { useCallback, useEffect, useState } from "react";
import { lecturerTitleApi } from "@/features/lecturer-titles/api/lecturerTitleApi";
import type { LecturerTitle } from "@/features/lecturer-titles/types/lecturerTitle";
import { lecturerApi } from "@/features/lecturers/api/lecturerApi";
import {
  getLecturersApiErrorMessage,
  getLecturerValidationResult,
  toCreateLecturerRequest,
  toLecturerListItem,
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
import { workerApi } from "@/features/workers/api/workerApi";
import type { WorkerPickerItem } from "@/features/workers/types/workerPicker";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const lecturerSortComparators: Record<
  LecturerSortKey,
  (left: LecturerListItem, right: LecturerListItem) => number
> = {
  id: (left, right) => left.id - right.id,
  lecturerTitleName: (left, right) =>
    left.lecturerTitleName.localeCompare(right.lecturerTitleName),
  firstName: (left, right) => left.firstName.localeCompare(right.firstName),
  lastName: (left, right) => left.lastName.localeCompare(right.lastName),
  email: (left, right) => left.email.localeCompare(right.email),
  phoneNumber: (left, right) => left.phoneNumber.localeCompare(right.phoneNumber),
  fullName: (left, right) => left.fullName.localeCompare(right.fullName),
};

export function useLecturersPage() {
  const [lecturers, setLecturers] = useState<LecturerListItem[]>([]);
  const [selectedLecturer, setSelectedLecturer] = useState<Lecturer | null>(null);
  const [lecturerTitles, setLecturerTitles] = useState<LecturerTitle[]>([]);
  const [workers, setWorkers] = useState<WorkerPickerItem[]>([]);
  const [searchText, setSearchText] = useState(initialLecturerFiltersState.searchText);
  const [firstNameText, setFirstNameText] = useState(
    initialLecturerFiltersState.firstNameText
  );
  const [lastNameText, setLastNameText] = useState(
    initialLecturerFiltersState.lastNameText
  );
  const [titleFilter, setTitleFilter] = useState(
    initialLecturerFiltersState.lecturerTitleId
  );
  const [isLoading, setIsLoading] = useState(false);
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
  } = useSelectedEntity<Lecturer, LecturerFormState, number>({
    emptyFormState: emptyLecturerFormState,
    getId: (lecturer) => lecturer.id,
    toFormState: toLecturerFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const filterLecturer = useCallback(
    (lecturer: LecturerListItem) => {
      const matchesText = lecturer.fullName.toLowerCase().includes(searchText.toLowerCase());
      const matchesFirstName = lecturer.firstName
        .toLowerCase()
        .includes(firstNameText.toLowerCase());
      const matchesLastName = lecturer.lastName
        .toLowerCase()
        .includes(lastNameText.toLowerCase());
      const matchesTitle = !titleFilter || String(lecturer.lecturerTitleId) === titleFilter;

      return matchesText && matchesFirstName && matchesLastName && matchesTitle;
    },
    [firstNameText, lastNameText, searchText, titleFilter]
  );

  const {
    items: filteredLecturers,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<LecturerListItem, LecturerSortKey>({
    compareMap: lecturerSortComparators,
    filterItem: filterLecturer,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: lecturers,
    numericKeys: numericLecturerSortKeys,
  });

  const loadLecturers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await lecturerApi.getLecturerList();
      setLecturers(data);
      return data;
    } catch (error) {
      console.error("Error while loading lecturers:", error);
      setErrorMessage("Nie udalo sie pobrac prowadzacych z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadLecturerTitles = useCallback(async () => {
    try {
      const data = await lecturerTitleApi.getAllLecturerTitles();
      setLecturerTitles(data);
      return data;
    } catch (error) {
      console.error("Error while loading lecturer titles:", error);
      setErrorMessage("Nie udalo sie pobrac tytulow prowadzacych z API.");
      return [];
    }
  }, []);

  const loadWorkers = useCallback(async () => {
    try {
      const data = await workerApi.getWorkerPickerItems();
      setWorkers(data);
      return data;
    } catch (error) {
      console.error("Error while loading workers:", error);
      setErrorMessage("Nie udalo sie pobrac pracownikow z API.");
      return [];
    }
  }, []);

  useEffect(() => {
    void loadLecturers();
    void loadLecturerTitles();
    void loadWorkers();
  }, [loadLecturerTitles, loadLecturers, loadWorkers]);

  const updateField = useCallback(
    <TField extends EditableLecturerField>(
      field: TField,
      value: LecturerFormState[TField]
    ) => {
      setFormState((currentFormState) => {
        let nextFormState: LecturerFormState = {
          ...currentFormState,
          [field]: value,
        };

        if (field === "workerId") {
          const worker = workers.find((item) => String(item.id) === value);
          if (worker) {
            const nameParts = worker.fullName.split(" ");
            const firstName = nameParts[0] ?? "";
            const lastName = nameParts.slice(1).join(" ");
            nextFormState = {
              ...nextFormState,
              firstName,
              lastName,
              email: worker.contactEmail,
              phoneNumber: worker.contactPhone,
            };
          }
        }

        if (Object.keys(validationErrors).length > 0) {
          const validationResult = getLecturerValidationResult(nextFormState);
          setValidationErrors(validationResult.fieldErrors);
          setErrorMessage(validationResult.message);
        }

        return nextFormState;
      });
    },
    [setFormState, validationErrors, workers]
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
      action:
        isNewLecturer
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
    const savedLecturerListItem = toLecturerListItem(savedLecturer);
    setLecturers((currentLecturers) =>
      isNewLecturer
        ? [
            savedLecturerListItem,
            ...currentLecturers.filter((lecturer) => lecturer.id !== savedLecturer.id),
          ]
        : currentLecturers.map((lecturer) =>
            lecturer.id === savedLecturer.id ? savedLecturerListItem : lecturer
          )
    );

    if (isNewLecturer) {
      setSort("id", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
    }

    setSelectedLecturer(savedLecturer);
    selectEntity(savedLecturer);
  }, [executeCrudActionWithResult, formState, selectEntity, setSort]);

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
    filteredLecturers,
    firstNameText,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    lastNameText,
    lecturerTitles,
    loadLecturers,
    onSelectLecturer: handleSelectLecturer,
    searchText,
    selectedLecturerId: selectedId,
    setFirstNameText,
    setLastNameText,
    setSearchText,
    setTitleFilter,
    sortDirection,
    sortKey,
    tableResetToFirstPageKey,
    titleFilter,
    updateField,
    validationErrors,
    workers,
  };
}
