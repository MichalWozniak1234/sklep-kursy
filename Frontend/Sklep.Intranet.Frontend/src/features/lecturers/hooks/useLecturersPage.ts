import { useCallback, useEffect, useState } from "react";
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
import type { Lecturer } from "@/features/lecturers/types/lecturer";
import {
  emptyLecturerFormState,
  initialLecturerFiltersState,
  numericLecturerSortKeys,
  type EditableLecturerField,
  type LecturerFormState,
  type LecturerSortKey,
} from "@/features/lecturers/types/lecturerForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const lecturerSortComparators: Record<
  LecturerSortKey,
  (left: Lecturer, right: Lecturer) => number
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
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [lecturerTitles, setLecturerTitles] = useState<LecturerTitle[]>([]);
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
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const {
    formState,
    isCreating,
    restoreFormState,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<Lecturer, LecturerFormState, number>({
    emptyFormState: emptyLecturerFormState,
    getId: (lecturer) => lecturer.id,
    toFormState: toLecturerFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage, setSuccessMessage);

  const filterLecturer = useCallback(
    (lecturer: Lecturer) => {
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
  } = useSortableList<Lecturer, LecturerSortKey>({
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
      const data = await lecturerApi.getAllLecturers();
      setLecturers(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading lecturers:", error);
      setErrorMessage("Nie udalo sie pobrac prowadzacych z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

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

  useEffect(() => {
    void loadLecturers();
    void loadLecturerTitles();
  }, [loadLecturerTitles, loadLecturers]);

  const updateField = useCallback(
    <TField extends EditableLecturerField>(
      field: TField,
      value: LecturerFormState[TField]
    ) => {
      setFormState((currentFormState) => {
        const nextFormState = {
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

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    restoreFormState(lecturers);
  }, [lecturers, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSelectLecturer = useCallback(
    (lecturer: Lecturer) => {
      setValidationErrors({});
      selectEntity(lecturer);
    },
    [selectEntity]
  );

  const handleSave = useCallback(async () => {
    const validationResult = getLecturerValidationResult(formState);
    const isCreating = formState.id === null;
    const createdLecturerSnapshot = isCreating
      ? {
          lecturerTitleId: formState.lecturerTitleId.trim()
            ? Number(formState.lecturerTitleId)
            : null,
          firstName: formState.firstName.trim().toLowerCase(),
          lastName: formState.lastName.trim().toLowerCase(),
          email: formState.email.trim().toLowerCase(),
          phoneNumber: formState.phoneNumber.trim(),
        }
      : null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => lecturerApi.createLecturer(toCreateLecturerRequest(formState))
          : async () => lecturerApi.updateLecturer(toUpdateLecturerRequest(formState)),
      errorMessage: "Nie udalo sie zapisac prowadzacego.",
      getErrorMessage: (error) =>
        getLecturersApiErrorMessage(error, "Nie udalo sie zapisac prowadzacego."),
      logLabel: "saving lecturer",
      successMessage: "zapisano pomyslnie",
    });

    if (wasSaved) {
      setValidationErrors({});
      const loadedLecturers = await loadLecturers();

      if (createdLecturerSnapshot) {
        const createdLecturer = loadedLecturers.find(
          (lecturer) =>
            lecturer.lecturerTitleId === createdLecturerSnapshot.lecturerTitleId &&
            lecturer.firstName.trim().toLowerCase() === createdLecturerSnapshot.firstName &&
            lecturer.lastName.trim().toLowerCase() === createdLecturerSnapshot.lastName &&
            lecturer.email.trim().toLowerCase() === createdLecturerSnapshot.email &&
            lecturer.phoneNumber.trim() === createdLecturerSnapshot.phoneNumber
        );

        if (createdLecturer) {
          selectEntity(createdLecturer);
        }
      }
    }
  }, [executeCrudAction, formState, loadLecturers, selectEntity]);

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
      await loadLecturers();
    }
  }, [executeCrudAction, formState.id, loadLecturers]);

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
    titleFilter,
    updateField,
    validationErrors,
  };
}
