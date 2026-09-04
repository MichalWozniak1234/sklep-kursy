import { useCallback, useEffect, useMemo, useState } from "react";
import { courseGroupApi } from "@/features/course-groups/api/courseGroupApi";
import {
  getCourseGroupsApiErrorMessage,
  getCourseGroupValidationResult,
  toCourseGroupFormState,
  toCreateCourseGroupRequest,
  toUpdateCourseGroupRequest,
} from "@/features/course-groups/mappers/courseGroupMappers";
import type {
  CourseGroup,
  CourseGroupListItem,
  CourseGroupMemberListItem,
  CourseGroupMemberPickerItem,
  CourseGroupStudentGroupItem,
} from "@/features/course-groups/types/courseGroup";
import {
  emptyCourseGroupFormState,
  initialCourseGroupFiltersState,
  numericCourseGroupSortKeys,
  type CourseGroupFormState,
  type CourseGroupSortDirection,
  type CourseGroupSortKey,
  type EditableCourseGroupField,
} from "@/features/course-groups/types/courseGroupForm";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

function parseOptionalId(value: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function parseOptionalBool(value: string): boolean | undefined {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return undefined;
}

function getCourseGroupMemberKey(
  member: Pick<CourseGroupMemberListItem | CourseGroupMemberPickerItem, "studentProfileId" | "userId">
) {
  return member.studentProfileId !== null
    ? `student:${member.studentProfileId}`
    : `user:${member.userId}`;
}

function memberMatchesSearch(member: CourseGroupMemberListItem, searchText: string) {
  const search = searchText.trim().toLowerCase();
  if (!search) {
    return true;
  }

  return (
    member.studentFullName.toLowerCase().includes(search) ||
    member.studentNumber.toLowerCase().includes(search) ||
    member.studentEmail.toLowerCase().includes(search) ||
    member.userId.toLowerCase().includes(search)
  );
}

function toLinkedStudentGroup(group: CourseGroupStudentGroupItem): StudentGroupListItem {
  return {
    id: group.studentGroupId,
    code: group.studentGroupCode,
    name: group.studentGroupName,
    currentSemesterNumber: null,
    memberCount: 0,
    activeMemberCount: 0,
    isActive: true,
    studyPlanId: null,
    studyPlanName: "",
    fromSemesterNumber: null,
    specializationId: null,
    specialization: "",
  };
}

export function useCourseGroupsPage() {
  const [groups, setGroups] = useState<CourseGroupListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pendingMembers, setPendingMembers] = useState<CourseGroupMemberListItem[]>([]);
  const [removedMemberIds, setRemovedMemberIds] = useState<number[]>([]);
  const [serverMembers, setServerMembers] = useState<CourseGroupMemberListItem[]>([]);
  const [memberTotalCount, setMemberTotalCount] = useState(0);
  const [memberTotalPages, setMemberTotalPages] = useState(0);
  const [savedMemberCount, setSavedMemberCount] = useState(0);
  const [memberPage, setMemberPage] = useState(1);
  const [memberSearchText, setMemberSearchTextState] = useState("");
  const [debouncedMemberSearch, setDebouncedMemberSearch] = useState("");
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [memberEditorEpoch, setMemberEditorEpoch] = useState(0);
  const [excludedStudentGroupMemberStudentProfileIds, setExcludedStudentGroupMemberStudentProfileIds] = useState<number[]>([]);
  const [linkedStudentGroups, setLinkedStudentGroups] = useState<StudentGroupListItem[]>([]);
  const [selectedMemberKey, setSelectedMemberKey] = useState("");
  const [searchText, setSearchTextState] = useState(initialCourseGroupFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialCourseGroupFiltersState.searchText);
  const [selectedCourseId, setSelectedCourseIdState] = useState(
    initialCourseGroupFiltersState.selectedCourseId
  );
  const [activeFilter, setActiveFilterState] = useState(initialCourseGroupFiltersState.activeFilter);
  const [sortKey, setSortKey] = useState<CourseGroupSortKey>("id");
  const [sortDirection, setSortDirection] = useState<CourseGroupSortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [detailsCourseLabel, setDetailsCourseLabel] = useState("");

  const {
    formState,
    isCreating,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<CourseGroupListItem, CourseGroupFormState, number>({
    emptyFormState: emptyCourseGroupFormState,
    getId: (group) => group.id,
    toFormState: toCourseGroupFormState,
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
  const setSelectedCourseId = useCallback(
    (value: string) => resetToFirstPage(() => setSelectedCourseIdState(value)),
    [resetToFirstPage]
  );
  const setActiveFilter = useCallback(
    (value: string) => resetToFirstPage(() => setActiveFilterState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: CourseGroupSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" || numericCourseGroupSortKeys.includes(nextSortKey) ? "desc" : "asc"
      );
      return nextSortKey;
    });
    setPage(1);
  }, []);

  const resetMemberEditorState = useCallback(() => {
    setPendingMembers([]);
    setRemovedMemberIds([]);
    setExcludedStudentGroupMemberStudentProfileIds([]);
    setServerMembers([]);
    setMemberTotalCount(0);
    setMemberTotalPages(0);
    setSavedMemberCount(0);
    setMemberPage(1);
    setMemberSearchTextState("");
    setDebouncedMemberSearch("");
    setSelectedMemberKey("");
    setMemberEditorEpoch((current) => current + 1);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchText]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedMemberSearch((previous) => {
        if (previous !== memberSearchText) {
          setMemberPage(1);
        }

        return memberSearchText;
      });
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [memberSearchText]);

  const serverSearch = useMemo(() => toServerSearch(debouncedSearch), [debouncedSearch]);
  const memberServerSearch = useMemo(
    () => toServerSearch(debouncedMemberSearch),
    [debouncedMemberSearch]
  );

  const loadGroups = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await courseGroupApi.getCourseGroupList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        courseId: parseOptionalId(selectedCourseId),
        isActive: parseOptionalBool(activeFilter),
        sortKey,
        sortDirection,
      });
      setGroups(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading course groups:", error);
      setGroups(emptyPagedResult<CourseGroupListItem>().items);
      setTotalCount(0);
      setErrorMessage("Nie udalo sie pobrac grup kursow z API.");
    } finally {
      setIsLoading(false);
    }
  }, [activeFilter, page, selectedCourseId, serverSearch, sortDirection, sortKey]);

  const loadGroupDetails = useCallback(async (groupId: number) => {
    const details = await courseGroupApi.getCourseGroupFormById(groupId);
    setLinkedStudentGroups(details.studentGroups.map(toLinkedStudentGroup));
    setSavedMemberCount(details.memberCount);
    setFormState(toCourseGroupFormState(details));
    setDetailsCourseLabel(`${details.courseCode} | ${details.courseTitle}`);
    return details;
  }, [setFormState]);

  const loadMembers = useCallback(async (groupId: number) => {
    setIsLoadingMembers(true);

    try {
      const data = await courseGroupApi.getCourseGroupMembers(groupId, {
        page: memberPage,
        pageSize: DEFAULT_PAGE_SIZE,
        search: memberServerSearch,
      });
      setServerMembers(data.items);
      setMemberTotalCount(data.totalCount);
      setMemberTotalPages(data.totalPages);
    } catch (error) {
      console.error("Error while loading course group members:", error);
      setServerMembers([]);
      setMemberTotalCount(0);
      setMemberTotalPages(0);
      setErrorMessage("Nie udalo sie pobrac czlonkow grupy kursu.");
    } finally {
      setIsLoadingMembers(false);
    }
  }, [memberPage, memberServerSearch]);

  useEffect(() => {
    void loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    if (selectedId === null) {
      setServerMembers([]);
      setMemberTotalCount(0);
      setMemberTotalPages(0);
      return;
    }

    void loadMembers(selectedId);
  }, [loadMembers, memberEditorEpoch, selectedId]);

  const updateField = useCallback(
    (field: EditableCourseGroupField, value: string | string[]) => {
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
    resetMemberEditorState();
    setLinkedStudentGroups([]);
    setDetailsCourseLabel("");
    resetSelection(true);
  }, [resetMemberEditorState, resetSelection]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    if (selectedId !== null) {
      resetMemberEditorState();
      void loadGroupDetails(selectedId);
      return;
    }

    resetMemberEditorState();
    setLinkedStudentGroups([]);
    setDetailsCourseLabel("");
    resetSelection();
  }, [loadGroupDetails, resetMemberEditorState, resetSelection, selectedId]);

  const handleSelectGroup = useCallback(
    async (group: CourseGroupListItem) => {
      setValidationErrors({});
      resetMemberEditorState();
      setSavedMemberCount(group.memberCount);
      selectEntity(group);
      try {
        await loadGroupDetails(group.id);
      } catch (error) {
        console.error("Error while loading course group details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow grupy kursu.");
      }
    },
    [loadGroupDetails, resetMemberEditorState, selectEntity]
  );

  const toListItem = useCallback((group: CourseGroup): CourseGroupListItem => ({
    id: group.id,
    courseId: group.courseId,
    courseCode: group.courseCode,
    courseTitle: group.courseTitle,
    name: group.name,
    studentGroupCount: group.studentGroupCount ?? group.studentGroups.length,
    memberCount: group.memberCount,
    activeMemberCount: group.memberCount,
    isActive: group.isActive,
  }), []);

  const handleSave = useCallback(async () => {
    const validationResult = getCourseGroupValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const addedMemberStudentProfileIds = pendingMembers
      .map((member) => member.studentProfileId)
      .filter((studentProfileId): studentProfileId is number => studentProfileId !== null);
    const addedMemberUserIds = pendingMembers
      .filter((member) => member.studentProfileId === null)
      .map((member) => member.userId);

    const saveResult = await executeCrudActionWithResult({
      action: isCreatingNow
        ? async () =>
            courseGroupApi.createCourseGroup(
              toCreateCourseGroupRequest(
                formState,
                addedMemberStudentProfileIds,
                addedMemberUserIds,
                excludedStudentGroupMemberStudentProfileIds,
                [],
                removedMemberIds
              )
            )
        : async () =>
            courseGroupApi.updateCourseGroup(
              toUpdateCourseGroupRequest(
                formState,
                addedMemberStudentProfileIds,
                addedMemberUserIds,
                excludedStudentGroupMemberStudentProfileIds,
                [],
                removedMemberIds
              )
            ),
      errorMessage: "Nie udalo sie zapisac grupy kursu.",
      getErrorMessage: (error) =>
        getCourseGroupsApiErrorMessage(error, "Nie udalo sie zapisac grupy kursu."),
      logLabel: "saving course group",
      successMessage: "zapisano pomyslnie",
    });

    if (!saveResult.wasSuccessful || !saveResult.data) {
      return;
    }

    const saved = saveResult.data;
    const item = toListItem(saved);
    setValidationErrors({});
    resetMemberEditorState();
    selectEntity(item);

    if (isCreatingNow) {
      setSortKey("id");
      setSortDirection("desc");
      setPage(1);
    }

    await loadGroupDetails(saved.id);
    await loadGroups();
  }, [
    excludedStudentGroupMemberStudentProfileIds,
    executeCrudActionWithResult,
    formState,
    loadGroupDetails,
    loadGroups,
    pendingMembers,
    removedMemberIds,
    resetMemberEditorState,
    selectEntity,
    toListItem,
  ]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac te grupe kursu?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => courseGroupApi.deleteCourseGroup(formState.id!),
      errorMessage: "Nie udalo sie usunac grupy kursu.",
      getErrorMessage: (error) =>
        getCourseGroupsApiErrorMessage(error, "Nie udalo sie usunac grupy kursu."),
      logLabel: "deleting course group",
    });

    if (wasDeleted) {
      resetMemberEditorState();
      setLinkedStudentGroups([]);
      setDetailsCourseLabel("");
      resetSelection();
      await loadGroups();
    }
  }, [executeCrudAction, formState.id, loadGroups, resetMemberEditorState, resetSelection]);

  const handleAddMember = useCallback(
    (pickerItem: CourseGroupMemberPickerItem) => {
      const memberKey = getCourseGroupMemberKey(pickerItem);
      if (pendingMembers.some((member) => getCourseGroupMemberKey(member) === memberKey)) {
        return;
      }

      setPendingMembers((current) => [
        ...current,
        {
          id: -Date.now(),
          courseGroupId: formState.id ?? 0,
          courseGroupName: formState.name,
          studentProfileId: pickerItem.studentProfileId,
          studentNumber: pickerItem.studentNumber,
          userId: pickerItem.userId,
          studentFullName: pickerItem.studentFullName,
          studentEmail: pickerItem.studentEmail,
          enrollmentId: pickerItem.enrollmentId,
          hasEnrollment: pickerItem.hasEnrollmentForCourse,
          isActive: true,
          source: 1,
          importedFromStudentGroup: false,
          excludedFromStudentGroupSync: false,
          sourceLabel: pickerItem.source === "Student" ? "Student" : "Klient",
        },
      ]);
      setMemberPage(1);
    },
    [formState.id, formState.name, pendingMembers]
  );

  const handleDeleteMember = useCallback((memberId: number) => {
    if (memberId < 0) {
      setPendingMembers((current) => current.filter((member) => member.id !== memberId));
      return;
    }

    const memberToRemove = serverMembers.find((member) => member.id === memberId);
    if (memberToRemove?.importedFromStudentGroup && memberToRemove.studentProfileId !== null) {
      setExcludedStudentGroupMemberStudentProfileIds((excluded) =>
        excluded.includes(memberToRemove.studentProfileId!)
          ? excluded
          : [...excluded, memberToRemove.studentProfileId!]
      );
    }

    setRemovedMemberIds((current) => (current.includes(memberId) ? current : [...current, memberId]));
  }, [serverMembers]);

  const handleApplyStudentGroups = useCallback(
    (studentGroups: StudentGroupListItem[]) => {
      setLinkedStudentGroups(studentGroups);
      updateField(
        "studentGroupIds",
        studentGroups.map((group) => String(group.id))
      );
    },
    [updateField]
  );

  const members = useMemo(() => {
    const removed = new Set(removedMemberIds);
    const visibleSaved = serverMembers.filter((member) => !removed.has(member.id));
    const visiblePending = pendingMembers.filter((member) =>
      memberMatchesSearch(member, memberSearchText)
    );

    return memberPage === 1 ? [...visiblePending, ...visibleSaved] : visibleSaved;
  }, [memberPage, memberSearchText, pendingMembers, removedMemberIds, serverMembers]);

  const memberCount = savedMemberCount - removedMemberIds.length + pendingMembers.length;
  const assignedMemberKeys = pendingMembers.map(getCourseGroupMemberKey);

  return {
    activeFilter,
    assignedMemberKeys,
    detailsCourseLabel,
    errorMessage,
    filteredGroups: groups,
    formState,
    handleAddMember,
    handleApplyStudentGroups,
    handleCancel,
    handleCreate,
    handleDelete,
    handleDeleteMember,
    handleSave,
    handleSortChange,
    isCreating,
    isLoading,
    isLoadingMembers,
    isSaving,
    linkedStudentGroups,
    loadGroups,
    memberCount,
    memberPage,
    memberSearchText,
    memberTotalCount,
    memberTotalPages,
    members,
    onSelectGroup: handleSelectGroup,
    page,
    searchText,
    selectedCourseId,
    selectedGroupId: selectedId,
    selectedMemberKey,
    setActiveFilter,
    setMemberPage,
    setMemberSearchText: setMemberSearchTextState,
    setPage,
    setSearchText,
    setSelectedCourseId,
    setSelectedMemberKey,
    sortDirection,
    sortKey,
    successMessage,
    totalCount,
    updateField,
    validationErrors,
  };
}
