import { useCallback, useEffect, useMemo, useState } from "react";
import { studentGroupApi } from "@/features/student-groups/api/studentGroupApi";
import { studyPlanApi } from "@/features/study-plans/api/studyPlanApi";
import { specializationApi } from "@/features/specializations/api/specializationApi";
import type { StudyPlanListItem } from "@/features/study-plans/types/studyPlan";
import {
  getStudentGroupsApiErrorMessage,
  getStudentGroupValidationResult,
  toCreateStudentGroupRequest,
  toStudentGroupFormState,
  toStudentGroupListItem,
  toUpdateStudentGroupRequest,
} from "@/features/student-groups/mappers/studentGroupMappers";
import type {
  StudentGroupListItem,
  StudentGroupMemberListItem,
  StudentGroupMemberPickerItem,
} from "@/features/student-groups/types/studentGroup";
import {
  emptyStudentGroupFormState,
  initialStudentGroupFiltersState,
  numericStudentGroupSortKeys,
  type EditableStudentGroupField,
  type StudentGroupFormState,
  type StudentGroupSortDirection,
  type StudentGroupSortKey,
} from "@/features/student-groups/types/studentGroupForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

function parseOptionalBool(value: string): boolean | undefined {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return undefined;
}

export function useStudentGroupsPage() {
  const [groups, setGroups] = useState<StudentGroupListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [editedMembers, setEditedMembers] = useState<StudentGroupMemberListItem[]>([]);
  const [removedMemberIds, setRemovedMemberIds] = useState<number[]>([]);
  const [selectedStudentProfileId, setSelectedStudentProfileId] = useState<number | null>(null);
  const [searchText, setSearchTextState] = useState(initialStudentGroupFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialStudentGroupFiltersState.searchText);
  const [activeFilter, setActiveFilterState] = useState(initialStudentGroupFiltersState.activeFilter);
  const [sortKey, setSortKey] = useState<StudentGroupSortKey>("id");
  const [sortDirection, setSortDirection] = useState<StudentGroupSortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [studyPlanOptions, setStudyPlanOptions] = useState<StudyPlanListItem[]>([]);
  const [specializationOptions, setSpecializationOptions] = useState<{ id: number; name: string }[]>([]);

  const {
    formState,
    isCreating,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<StudentGroupListItem, StudentGroupFormState, number>({
    emptyFormState: emptyStudentGroupFormState,
    getId: (group) => group.id,
    toFormState: toStudentGroupFormState,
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
  const setActiveFilter = useCallback(
    (value: string) => resetToFirstPage(() => setActiveFilterState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: StudentGroupSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" || numericStudentGroupSortKeys.includes(nextSortKey) ? "desc" : "asc"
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

  const loadGroups = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await studentGroupApi.getStudentGroupList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        isActive: parseOptionalBool(activeFilter),
        sortKey,
        sortDirection,
      });
      setGroups(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading student groups:", error);
      setGroups(emptyPagedResult<StudentGroupListItem>().items);
      setTotalCount(0);
      setErrorMessage("Nie udalo sie pobrac grup studentow z API.");
    } finally {
      setIsLoading(false);
    }
  }, [activeFilter, page, serverSearch, sortDirection, sortKey]);

  const loadGroupDetails = useCallback(async (groupId: number) => {
    const details = await studentGroupApi.getStudentGroupFormById(groupId);
    setEditedMembers(details.members);
    setRemovedMemberIds([]);
    setSelectedStudentProfileId(null);
    setFormState(toStudentGroupFormState(details));
    return details;
  }, [setFormState]);

  useEffect(() => {
    void loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    void Promise.all([studyPlanApi.getPickerItems(), specializationApi.getAllSpecializations()])
      .then(([plans, specializations]) => {
        setStudyPlanOptions(plans);
        setSpecializationOptions(specializations);
      })
      .catch(() => undefined);
  }, []);

  const updateField = useCallback(
    (field: EditableStudentGroupField, value: string) => {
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

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    setEditedMembers([]);
    setRemovedMemberIds([]);
    setSelectedStudentProfileId(null);
    resetSelection(true);
  }, [resetSelection]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    if (selectedId !== null) {
      void loadGroupDetails(selectedId);
      return;
    }

    setEditedMembers([]);
    setRemovedMemberIds([]);
    setSelectedStudentProfileId(null);
    resetSelection();
  }, [loadGroupDetails, resetSelection, selectedId]);

  const handleSelectGroup = useCallback(
    async (group: StudentGroupListItem) => {
      setValidationErrors({});
      selectEntity(group);
      try {
        await loadGroupDetails(group.id);
      } catch (error) {
        console.error("Error while loading student group details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow grupy studentow.");
      }
    },
    [loadGroupDetails, selectEntity]
  );

  const handleSave = useCallback(async () => {
    const validationResult = getStudentGroupValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const addedMemberStudentProfileIds = editedMembers
      .filter((member) => member.id < 0)
      .map((member) => member.studentProfileId)
      .filter((studentProfileId): studentProfileId is number => studentProfileId !== null);

    const saveResult = await executeCrudActionWithResult({
      action: isCreatingNow
        ? async () =>
            studentGroupApi.createStudentGroup(
              toCreateStudentGroupRequest(formState, addedMemberStudentProfileIds, removedMemberIds)
            )
        : async () =>
            studentGroupApi.updateStudentGroup(
              toUpdateStudentGroupRequest(formState, addedMemberStudentProfileIds, removedMemberIds)
            ),
      errorMessage: "Nie udalo sie zapisac grupy studentow.",
      getErrorMessage: (error) =>
        getStudentGroupsApiErrorMessage(error, "Nie udalo sie zapisac grupy studentow."),
      logLabel: "saving student group",
      successMessage: "zapisano pomyslnie",
    });

    if (!saveResult.wasSuccessful || !saveResult.data) {
      return;
    }

    const saved = saveResult.data;
    const listItem = toStudentGroupListItem(saved);
    setValidationErrors({});
    selectEntity(listItem);
    await loadGroupDetails(saved.id);

    if (isCreatingNow) {
      setSortKey("id");
      setSortDirection("desc");
      setPage(1);
    }

    await loadGroups();
  }, [editedMembers, executeCrudActionWithResult, formState, loadGroupDetails, loadGroups, removedMemberIds, selectEntity]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac te grupe studentow?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => studentGroupApi.deleteStudentGroup(formState.id!),
      errorMessage: "Nie udalo sie usunac grupy studentow.",
      getErrorMessage: (error) =>
        getStudentGroupsApiErrorMessage(error, "Nie udalo sie usunac grupy studentow."),
      logLabel: "deleting student group",
    });

    if (wasDeleted) {
      setEditedMembers([]);
      setRemovedMemberIds([]);
      resetSelection();
      await loadGroups();
    }
  }, [executeCrudAction, formState.id, loadGroups, resetSelection]);

  const handleAddMember = useCallback(
    (pickerItem: StudentGroupMemberPickerItem) => {
      if (editedMembers.some((member) => member.studentProfileId === pickerItem.studentProfileId)) {
        return;
      }

      setEditedMembers((current) => [
        ...current,
        {
          id: -Date.now(),
          studentGroupId: formState.id ?? 0,
          studentGroupCode: formState.code,
          studentProfileId: pickerItem.studentProfileId,
          studentNumber: pickerItem.studentNumber,
          userId: pickerItem.userId,
          studentFullName: pickerItem.studentFullName,
          studentEmail: pickerItem.studentEmail,
          isActive: true,
          joinedAt: new Date().toISOString(),
          leftAt: null,
          notes: "",
        },
      ]);
    },
    [editedMembers, formState.code, formState.id]
  );

  const handleDeleteMember = useCallback((memberId: number) => {
    if (memberId > 0) {
      setRemovedMemberIds((current) => (current.includes(memberId) ? current : [...current, memberId]));
    }

    setEditedMembers((current) => current.filter((member) => member.id !== memberId));
  }, []);

  return {
    activeFilter,
    errorMessage,
    filteredGroups: groups,
    formState,
    handleAddMember,
    handleCancel,
    handleCreate,
    handleDelete,
    handleDeleteMember,
    handleSave,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    loadGroups,
    members: editedMembers,
    onSelectGroup: handleSelectGroup,
    page,
    searchText,
    selectedGroupId: selectedId,
    selectedStudentProfileId,
    setActiveFilter,
    setPage,
    setSearchText,
    setSelectedStudentProfileId,
    sortDirection,
    sortKey,
    successMessage,
    studyPlanOptions,
    specializationOptions,
    totalCount,
    updateField,
    validationErrors,
  };
}
