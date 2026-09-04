import { useCallback, useEffect, useMemo, useState } from "react";
import { studentApi } from "@/features/students/api/studentApi";
import { studyPlanApi } from "@/features/study-plans/api/studyPlanApi";
import type { StudyPlanListItem } from "@/features/study-plans/types/studyPlan";
import {
  getStudentsApiErrorMessage,
  getStudentValidationResult,
  toCreateStudentRequest,
  toStudentFormState,
  toStudentListItem,
  toUpdateStudentRequest,
} from "@/features/students/mappers/studentMappers";
import type { Student, StudentListItem } from "@/features/students/types/student";
import {
  emptyStudentFormState,
  numericStudentSortKeys,
  type EditableStudentField,
  type StudentFormState,
  type StudentSortKey,
} from "@/features/students/types/studentForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import type { SortDirection } from "@/hooks/useSortableList";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

export function useStudentsPage() {
  const [students, setStudents] = useState<StudentListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchText, setSearchTextState] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [studyModeFilter, setStudyModeFilterState] = useState("");
  const [statusFilter, setStatusFilterState] = useState("");
  const [sortKey, setSortKey] = useState<StudentSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [studyPlanOptions, setStudyPlanOptions] = useState<StudyPlanListItem[]>([]);

  const {
    formState,
    isCreating,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<StudentListItem, StudentFormState, number>({
    emptyFormState: emptyStudentFormState,
    getId: (student) => student.id,
    toFormState: toStudentFormState,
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
  const setStudyModeFilter = useCallback(
    (value: string) => resetToFirstPage(() => setStudyModeFilterState(value)),
    [resetToFirstPage]
  );
  const setStatusFilter = useCallback(
    (value: string) => resetToFirstPage(() => setStatusFilterState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: StudentSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" || numericStudentSortKeys.includes(nextSortKey) ? "desc" : "asc"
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

  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await studentApi.getStudentList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        studyMode: studyModeFilter === "" ? undefined : Number(studyModeFilter),
        status: statusFilter === "" ? undefined : Number(statusFilter),
        sortKey,
        sortDirection,
      });
      setStudents(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading students:", error);
      setStudents(emptyPagedResult<StudentListItem>().items);
      setTotalCount(0);
      setErrorMessage(getStudentsApiErrorMessage(error, "Nie udalo sie pobrac studentow z API."));
    } finally {
      setIsLoading(false);
    }
  }, [page, serverSearch, sortDirection, sortKey, statusFilter, studyModeFilter]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    void studyPlanApi.getPickerItems().then(setStudyPlanOptions).catch(() => undefined);
  }, []);

  const updateField = useCallback(
    (field: EditableStudentField, value: string) => {
      setFormState((current) => ({ ...current, [field]: value }));
      if (validationErrors[field]) {
        setValidationErrors((current) => {
          const next = { ...current };
          delete next[field];
          return next;
        });
      }
    },
    [setFormState, validationErrors]
  );

  const handleSelectStudent = useCallback(
    async (student: StudentListItem) => {
      setValidationErrors({});
      selectEntity(student);
      try {
        const details = await studentApi.getStudentFormById(student.id);
        setSelectedStudent(details);
        setFormState(toStudentFormState(details));
      } catch (error) {
        console.error("Error while loading student details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow studenta.");
      }
    },
    [selectEntity, setFormState]
  );

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    setSelectedStudent(null);
    resetSelection(true);
  }, [resetSelection]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    if (selectedStudent) {
      setFormState(toStudentFormState(selectedStudent));
      return;
    }

    resetSelection();
  }, [resetSelection, selectedStudent, setFormState]);

  const handleSave = useCallback(async () => {
    const validationResult = getStudentValidationResult(formState);
    const isNewStudent = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action: isNewStudent
        ? async () => studentApi.createStudent(toCreateStudentRequest(formState))
        : async () => studentApi.updateStudent(toUpdateStudentRequest(formState)),
      errorMessage: "Nie udalo sie zapisac studenta.",
      getErrorMessage: (error) =>
        getStudentsApiErrorMessage(error, "Nie udalo sie zapisac studenta."),
      logLabel: "saving student",
      successMessage: "zapisano pomyslnie",
    });

    if (!saveResult.wasSuccessful || !saveResult.data) {
      return;
    }

    const saved = saveResult.data;
    setSelectedStudent(saved);
    setFormState(toStudentFormState(saved));

    if (isNewStudent) {
      setSortKey("id");
      setSortDirection("desc");
      setPage(1);
    }

    await loadStudents();
    selectEntity(toStudentListItem(saved));
  }, [executeCrudActionWithResult, formState, loadStudents, selectEntity, setFormState]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac tego studenta?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => studentApi.deleteStudent(formState.id!),
      errorMessage: "Nie udalo sie usunac studenta.",
      getErrorMessage: (error) =>
        getStudentsApiErrorMessage(error, "Nie udalo sie usunac studenta."),
      logLabel: "deleting student",
    });

    if (wasDeleted) {
      setSelectedStudent(null);
      resetSelection();
      await loadStudents();
    }
  }, [executeCrudAction, formState.id, loadStudents, resetSelection]);

  return {
    errorMessage,
    filteredStudents: students,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    handleSelectStudent,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    loadStudents,
    page,
    searchText,
    selectedStudent,
    selectedStudentId: selectedId,
    setPage,
    setSearchText,
    setStatusFilter,
    setStudyModeFilter,
    sortDirection,
    sortKey,
    statusFilter,
    studyModeFilter,
    studyPlanOptions,
    successMessage,
    totalCount,
    updateField,
    validationErrors,
  };
}
