import { useCallback, useEffect, useState } from "react";
import { studentGroupApi } from "@/features/student-groups/api/studentGroupApi";
import {
  getStudentGroupsApiErrorMessage,
  getStudentGroupValidationResult,
  toCreateStudentGroupRequest,
  toStudentGroupFormState,
  toUpdateStudentGroupRequest,
} from "@/features/student-groups/mappers/studentGroupMappers";
import type {
  StudentGroup,
  StudentGroupListItem,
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
  const [selectedGroupDetails, setSelectedGroupDetails] = useState<StudentGroup | null>(null);
  const [memberPickerItems, setMemberPickerItems] = useState<StudentGroupMemberPickerItem[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [searchText, setSearchText] = useState(initialStudentGroupFiltersState.searchText);
  const [activeFilter, setActiveFilter] = useState(initialStudentGroupFiltersState.activeFilter);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);

  const {
    formState,
    isCreating,
    resetSelection,
    restoreFormState,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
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
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading student groups:", error);
      setErrorMessage("Nie udalo sie pobrac grup studentow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  const loadGroupDetails = useCallback(async (groupId: number) => {
    const details = await studentGroupApi.getStudentGroupFormById(groupId);
    const picker = await studentGroupApi.getMemberPickerItems(groupId);
    setSelectedGroupDetails(details);
    setMemberPickerItems(picker);
    setSelectedUserId("");
    setFormState(toStudentGroupFormState(details));
    return details;
  }, [setFormState]);

  useEffect(() => {
    void loadGroups();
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
    setSelectedGroupDetails(null);
    setMemberPickerItems([]);
    setSelectedUserId("");
    resetSelection(true);
  }, [resetSelection]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    restoreFormState(groups);
  }, [groups, restoreFormState]);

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
        ? async () => studentGroupApi.createStudentGroup(toCreateStudentGroupRequest(formState))
        : async () => studentGroupApi.updateStudentGroup(toUpdateStudentGroupRequest(formState)),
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
    setValidationErrors({});
    setSelectedGroupDetails(saved);
    setGroups((current) => {
      const item: StudentGroupListItem = {
        id: saved.id,
        code: saved.code,
        name: saved.name,
        currentSemesterNumber: saved.currentSemesterNumber,
        memberCount: saved.members.length,
        activeMemberCount: saved.members.filter((member) => member.isActive).length,
        isActive: saved.isActive,
      };

      return isCreatingNow
        ? [item, ...current]
        : current.map((group) => (group.id === item.id ? item : group));
    });
    selectEntity({
      id: saved.id,
      code: saved.code,
      name: saved.name,
      currentSemesterNumber: saved.currentSemesterNumber,
      memberCount: saved.members.length,
      activeMemberCount: saved.members.filter((member) => member.isActive).length,
      isActive: saved.isActive,
    });
    await loadGroupDetails(saved.id);

    if (isCreatingNow) {
      setSort("id", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
    }
  }, [executeCrudActionWithResult, formState, loadGroupDetails, selectEntity, setSort]);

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
      setSelectedGroupDetails(null);
      resetSelection();
      await loadGroups();
    }
  }, [executeCrudAction, formState.id, loadGroups, resetSelection]);

  const handleAddMember = useCallback(
    async (userId: string) => {
      if (formState.id === null || !userId) {
        return;
      }

      const wasAdded = await executeCrudAction({
        action: async () => {
          await studentGroupApi.addMember(formState.id!, {
            userId,
            joinedAt: null,
            notes: "",
          });
        },
        errorMessage: "Nie udalo sie dodac czlonka grupy.",
        getErrorMessage: (error) =>
          getStudentGroupsApiErrorMessage(error, "Nie udalo sie dodac czlonka grupy."),
        logLabel: "adding student group member",
        successMessage: "dodano czlonka grupy",
      });

      if (wasAdded) {
        await loadGroupDetails(formState.id);
        await loadGroups();
      }
    },
    [executeCrudAction, formState.id, loadGroupDetails, loadGroups]
  );

  const handleDeleteMember = useCallback(
    async (memberId: number) => {
      if (formState.id === null) {
        return;
      }

      const wasDeleted = await executeCrudAction({
        action: async () => studentGroupApi.deleteMember(formState.id!, memberId),
        errorMessage: "Nie udalo sie usunac czlonka grupy.",
        getErrorMessage: (error) =>
          getStudentGroupsApiErrorMessage(error, "Nie udalo sie usunac czlonka grupy."),
        logLabel: "deleting student group member",
        successMessage: "usunieto czlonka grupy",
      });

      if (wasDeleted) {
        await loadGroupDetails(formState.id);
        await loadGroups();
      }
    },
    [executeCrudAction, formState.id, loadGroupDetails, loadGroups]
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
    members: selectedGroupDetails?.members ?? [],
    onSelectGroup: handleSelectGroup,
    searchText,
    selectedGroupId: selectedId,
    selectedUserId,
    setActiveFilter,
    setSearchText,
    setSelectedUserId,
    sortDirection,
    sortKey,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
