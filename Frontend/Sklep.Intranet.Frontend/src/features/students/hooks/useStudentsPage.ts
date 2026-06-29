import { useCallback, useEffect, useState } from "react";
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
import { useSortableList } from "@/hooks/useSortableList";

const comparators: Record<StudentSortKey, (left: StudentListItem, right: StudentListItem) => number> = {
  id: (left, right) => left.id - right.id,
  studentNumber: (left, right) => left.studentNumber.localeCompare(right.studentNumber),
  fullName: (left, right) => left.fullName.localeCompare(right.fullName),
  email: (left, right) => left.email.localeCompare(right.email),
  studyModeLabel: (left, right) => left.studyModeLabel.localeCompare(right.studyModeLabel),
  statusLabel: (left, right) => left.statusLabel.localeCompare(right.statusLabel),
  currentSemesterNumber: (left, right) => left.currentSemesterNumber - right.currentSemesterNumber,
};

export function useStudentsPage() {
  const [students, setStudents] = useState<StudentListItem[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchText, setSearchText] = useState("");
  const [studyModeFilter, setStudyModeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [studyPlanOptions, setStudyPlanOptions] = useState<StudyPlanListItem[]>([]);
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);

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

  const filterStudent = useCallback(
    (student: StudentListItem) => {
      const haystack = `${student.studentNumber} ${student.fullName} ${student.email} ${student.studyModeLabel} ${student.statusLabel}`.toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesMode = !studyModeFilter || student.studyMode === Number(studyModeFilter);
      const matchesStatus = !statusFilter || student.status === Number(statusFilter);
      return matchesText && matchesMode && matchesStatus;
    },
    [searchText, statusFilter, studyModeFilter]
  );

  const {
    items: filteredStudents,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<StudentListItem, StudentSortKey>({
    compareMap: comparators,
    filterItem: filterStudent,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: students,
    numericKeys: numericStudentSortKeys,
  });

  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await studentApi.getStudentList();
      setStudents(data);
      return data;
    } catch (error) {
      console.error("Error while loading students:", error);
      setErrorMessage("Nie udalo sie pobrac studentow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudents();
    void studyPlanApi.getAll().then(setStudyPlanOptions).catch(() => undefined);
  }, [loadStudents]);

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
    const listItem = toStudentListItem(saved);
    setStudents((current) =>
      isNewStudent
        ? [listItem, ...current.filter((student) => student.id !== saved.id)]
        : current.map((student) => (student.id === saved.id ? listItem : student))
    );
    setSelectedStudent(saved);
    selectEntity(listItem);
    setFormState(toStudentFormState(saved));

    if (isNewStudent) {
      setSort("id", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
    }
  }, [executeCrudActionWithResult, formState, selectEntity, setFormState, setSort]);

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
    filteredStudents,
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
    searchText,
    selectedStudent,
    selectedStudentId: selectedId,
    setSearchText,
    setStatusFilter,
    setStudyModeFilter,
    sortDirection,
    sortKey,
    statusFilter,
    studyModeFilter,
    studyPlanOptions,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
