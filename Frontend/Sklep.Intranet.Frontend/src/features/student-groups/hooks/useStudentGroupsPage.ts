import { useCallback, useEffect, useState } from "react";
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
  type StudentGroupSortKey,
} from "@/features/student-groups/types/studentGroupForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const comparators: Record<
  StudentGroupSortKey,
  (left: StudentGroupListItem, right: StudentGroupListItem) => number
> = {
  id: (left, right) => left.id - right.id,
  code: (left, right) => left.code.localeCompare(right.code),
  name: (left, right) => left.name.localeCompare(right.name),
  currentSemesterNumber: (left, right) =>
    (left.currentSemesterNumber ?? 0) - (right.currentSemesterNumber ?? 0),
  activeMemberCount: (left, right) => left.activeMemberCount - right.activeMemberCount,
  isActive: (left, right) => Number(left.isActive) - Number(right.isActive),
};

export function useStudentGroupsPage() {
  const [groups, setGroups] = useState<StudentGroupListItem[]>([]);
  const [editedMembers, setEditedMembers] = useState<StudentGroupMemberListItem[]>([]);
  const [memberPickerItems, setMemberPickerItems] = useState<StudentGroupMemberPickerItem[]>([]);
  const [selectedStudentProfileId, setSelectedStudentProfileId] = useState<number | null>(null);
  const [searchText, setSearchText] = useState(initialStudentGroupFiltersState.searchText);
  const [activeFilter, setActiveFilter] = useState(initialStudentGroupFiltersState.activeFilter);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);
  const [studyPlanOptions, setStudyPlanOptions] = useState<StudyPlanListItem[]>([]);
  const [specializationOptions, setSpecializationOptions] = useState<{ id: number; name: string }[]>([]);

  const {
    formState,
    isCreating,
    resetSelection,
    restoreFormState,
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

  const filterGroup = useCallback(
    (group: StudentGroupListItem) => {
      const haystack = `${group.code} ${group.name}`.toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesActive = !activeFilter || group.isActive === (activeFilter === "true");
      return matchesText && matchesActive;
    },
    [activeFilter, searchText]
  );

  const {
    items: filteredGroups,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<StudentGroupListItem, StudentGroupSortKey>({
    compareMap: comparators,
    filterItem: filterGroup,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: groups,
    numericKeys: numericStudentGroupSortKeys,
  });

  const loadGroups = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await studentGroupApi.getStudentGroupList();
      setGroups(data);
      return data;
    } catch (error) {
      console.error("Error while loading student groups:", error);
      setErrorMessage("Nie udalo sie pobrac grup studentow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadGroupDetails = useCallback(async (groupId: number) => {
    const details = await studentGroupApi.getStudentGroupFormById(groupId);
    const picker = await studentGroupApi.getMemberPickerItems(groupId);
    setEditedMembers(details.members);
    setMemberPickerItems(picker);
    setSelectedStudentProfileId(null);
    setFormState(toStudentGroupFormState(details));
    return details;
  }, [setFormState]);

  useEffect(() => {
    void loadGroups();
    void Promise.all([studyPlanApi.getAll(), specializationApi.getAllSpecializations()])
      .then(([plans, specializations]) => {
        setStudyPlanOptions(plans);
        setSpecializationOptions(specializations);
      })
      .catch(() => undefined);
  }, [loadGroups]);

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
    setSelectedStudentProfileId(null);
    resetSelection(true);
    void studentGroupApi.getMemberPickerItems(0).then(setMemberPickerItems).catch((error) => {
      console.error("Error while loading student group member picker:", error);
      setErrorMessage("Nie udalo sie pobrac listy uzytkownikow.");
    });
  }, [resetSelection]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    const restored = restoreFormState(groups);

    if (restored) {
      void loadGroupDetails(restored.id);
    }
  }, [groups, loadGroupDetails, restoreFormState]);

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

    const saveResult = await executeCrudActionWithResult({
      action: isCreatingNow
        ? async () =>
            studentGroupApi.createStudentGroup(
              toCreateStudentGroupRequest(
                formState,
                editedMembers
                  .map((member) => member.studentProfileId)
                  .filter((studentProfileId): studentProfileId is number => studentProfileId !== null)
              )
            )
        : async () =>
            studentGroupApi.updateStudentGroup(
              toUpdateStudentGroupRequest(
                formState,
                editedMembers
                  .map((member) => member.studentProfileId)
                  .filter((studentProfileId): studentProfileId is number => studentProfileId !== null)
              )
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
    setGroups((current) =>
      isCreatingNow
        ? [listItem, ...current]
        : current.map((group) => (group.id === listItem.id ? listItem : group)),
    );
    selectEntity(listItem);
    await loadGroupDetails(saved.id);

    if (isCreatingNow) {
      setSort("id", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
    }
  }, [editedMembers, executeCrudActionWithResult, formState, loadGroupDetails, selectEntity, setSort]);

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
      resetSelection();
      await loadGroups();
    }
  }, [executeCrudAction, formState.id, loadGroups, resetSelection]);

  const handleAddMember = useCallback(
    (studentProfileId: number) => {
      if (!studentProfileId || editedMembers.some((member) => member.studentProfileId === studentProfileId)) {
        return;
      }

      const pickerItem = memberPickerItems.find((item) => item.studentProfileId === studentProfileId);
      if (!pickerItem) {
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
    [editedMembers, formState.code, formState.id, memberPickerItems]
  );

  const handleDeleteMember = useCallback(
    (memberId: number) => {
      setEditedMembers((current) => current.filter((member) => member.id !== memberId));
    },
    []
  );

  return {
    activeFilter,
    errorMessage,
    filteredGroups,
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
    memberPickerItems,
    members: editedMembers,
    onSelectGroup: handleSelectGroup,
    searchText,
    selectedGroupId: selectedId,
    selectedStudentProfileId,
    setActiveFilter,
    setSearchText,
    setSelectedStudentProfileId,
    sortDirection,
    sortKey,
    successMessage,
    studyPlanOptions,
    specializationOptions,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
