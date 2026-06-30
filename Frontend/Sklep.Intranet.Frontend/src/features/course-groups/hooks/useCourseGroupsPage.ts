import { useCallback, useEffect, useState } from "react";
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
} from "@/features/course-groups/types/courseGroup";
import {
  emptyCourseGroupFormState,
  initialCourseGroupFiltersState,
  numericCourseGroupSortKeys,
  type CourseGroupFormState,
  type CourseGroupSortKey,
  type EditableCourseGroupField,
} from "@/features/course-groups/types/courseGroupForm";
import { courseApi } from "@/features/courses/api/courseApi";
import type { CourseListItem } from "@/features/courses/types/course";
import { studentGroupApi } from "@/features/student-groups/api/studentGroupApi";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const comparators: Record<
  CourseGroupSortKey,
  (left: CourseGroupListItem, right: CourseGroupListItem) => number
> = {
  id: (left, right) => left.id - right.id,
  courseCode: (left, right) => left.courseCode.localeCompare(right.courseCode),
  courseTitle: (left, right) => left.courseTitle.localeCompare(right.courseTitle),
  name: (left, right) => left.name.localeCompare(right.name),
  studentGroupCount: (left, right) => left.studentGroupCount - right.studentGroupCount,
  activeMemberCount: (left, right) => left.activeMemberCount - right.activeMemberCount,
  isActive: (left, right) => Number(left.isActive) - Number(right.isActive),
};

function getCourseGroupMemberKey(
  member: Pick<CourseGroupMemberListItem | CourseGroupMemberPickerItem, "studentProfileId" | "userId">
) {
  return member.studentProfileId !== null
    ? `student:${member.studentProfileId}`
    : `user:${member.userId}`;
}

export function useCourseGroupsPage() {
  const [groups, setGroups] = useState<CourseGroupListItem[]>([]);
  const [editedMembers, setEditedMembers] = useState<CourseGroupMemberListItem[]>([]);
  const [excludedStudentGroupMemberStudentProfileIds, setExcludedStudentGroupMemberStudentProfileIds] = useState<number[]>([]);
  const [memberPickerItems, setMemberPickerItems] = useState<CourseGroupMemberPickerItem[]>([]);
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [studentGroups, setStudentGroups] = useState<StudentGroupListItem[]>([]);
  const [selectedMemberKey, setSelectedMemberKey] = useState("");
  const [searchText, setSearchText] = useState(initialCourseGroupFiltersState.searchText);
  const [selectedCourseId, setSelectedCourseId] = useState(
    initialCourseGroupFiltersState.selectedCourseId
  );
  const [activeFilter, setActiveFilter] = useState(initialCourseGroupFiltersState.activeFilter);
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
  } = useSelectedEntity<CourseGroupListItem, CourseGroupFormState, number>({
    emptyFormState: emptyCourseGroupFormState,
    getId: (group) => group.id,
    toFormState: toCourseGroupFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

  const filterGroup = useCallback(
    (group: CourseGroupListItem) => {
      const haystack = `${group.courseCode} ${group.courseTitle} ${group.name}`.toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesCourse = !selectedCourseId || group.courseId === Number(selectedCourseId);
      const matchesActive = !activeFilter || group.isActive === (activeFilter === "true");
      return matchesText && matchesCourse && matchesActive;
    },
    [activeFilter, searchText, selectedCourseId]
  );

  const {
    items: filteredGroups,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<CourseGroupListItem, CourseGroupSortKey>({
    compareMap: comparators,
    filterItem: filterGroup,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: groups,
    numericKeys: numericCourseGroupSortKeys,
  });

  const loadReferenceData = useCallback(async () => {
    const [courseList, studentGroupList] = await Promise.all([
      courseApi.getCourseList(),
      studentGroupApi.getStudentGroupList(),
    ]);
    setCourses(courseList);
    setStudentGroups(studentGroupList);
  }, []);

  const loadGroups = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await courseGroupApi.getCourseGroupList();
      setGroups(data);
      return data;
    } catch (error) {
      console.error("Error while loading course groups:", error);
      setErrorMessage("Nie udalo sie pobrac grup kursow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadGroupDetails = useCallback(async (groupId: number) => {
    const details = await courseGroupApi.getCourseGroupFormById(groupId);
    const picker = await courseGroupApi.getMemberPickerItems(groupId, String(details.courseId));
    setEditedMembers(details.members);
    setExcludedStudentGroupMemberStudentProfileIds([]);
    setMemberPickerItems(picker);
    setSelectedMemberKey("");
    setFormState(toCourseGroupFormState(details));
    return details;
  }, [setFormState]);

  const syncMembersFromStudentGroups = useCallback(
    async (studentGroupIds: string[]) => {
      const selectedIds = studentGroupIds
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0);

      if (selectedIds.length === 0) {
        setEditedMembers((current) =>
          current.filter((member) => !member.importedFromStudentGroup)
        );
        return;
      }

      try {
        const selectedGroups = await Promise.all(
          selectedIds.map((studentGroupId) =>
            studentGroupApi.getStudentGroupFormById(studentGroupId)
          )
        );
        const pickerByStudentProfileId = new Map(
          memberPickerItems
            .filter((item) => item.studentProfileId !== null)
            .map((item) => [item.studentProfileId!, item])
        );
        const importedMembersByStudentProfileId = new Map<number, CourseGroupMemberListItem>();

        selectedGroups.forEach((studentGroup) => {
          studentGroup.members
            .filter((member) => member.isActive)
            .forEach((member) => {
              if (member.studentProfileId === null) {
                return;
              }

              if (importedMembersByStudentProfileId.has(member.studentProfileId)) {
                return;
              }

              if (excludedStudentGroupMemberStudentProfileIds.includes(member.studentProfileId)) {
                return;
              }

              const pickerItem = pickerByStudentProfileId.get(member.studentProfileId);
              importedMembersByStudentProfileId.set(member.studentProfileId, {
                id: -(studentGroup.id * 100000 + importedMembersByStudentProfileId.size + 1),
                courseGroupId: formState.id ?? 0,
                courseGroupName: formState.name,
                studentProfileId: member.studentProfileId,
                studentNumber: member.studentNumber,
                userId: member.userId,
                studentFullName: member.studentFullName,
                studentEmail: member.studentEmail,
                enrollmentId: pickerItem?.enrollmentId ?? null,
                hasEnrollment: pickerItem?.hasEnrollmentForCourse ?? false,
                isActive: true,
                source: 2,
                importedFromStudentGroup: true,
                excludedFromStudentGroupSync: false,
                sourceLabel: "Grupa studentow",
              });
            });
        });

        setEditedMembers((current) => {
          const manualMembers = current.filter((member) => !member.importedFromStudentGroup);
          const manualStudentProfileIds = new Set(
            manualMembers
              .map((member) => member.studentProfileId)
              .filter((studentProfileId): studentProfileId is number => studentProfileId !== null)
          );
          const importedMembers = [...importedMembersByStudentProfileId.values()].filter(
            (member) =>
              member.studentProfileId === null ||
              !manualStudentProfileIds.has(member.studentProfileId)
          );

          return [...manualMembers, ...importedMembers];
        });
      } catch (error) {
        console.error("Error while syncing course group members from student groups:", error);
        setErrorMessage("Nie udalo sie pobrac czlonkow wybranych grup studentow.");
      }
    },
    [excludedStudentGroupMemberStudentProfileIds, formState.id, formState.name, memberPickerItems]
  );

  useEffect(() => {
    void loadReferenceData();
    void loadGroups();
  }, [loadGroups, loadReferenceData]);

  const updateField = useCallback(
    (field: EditableCourseGroupField, value: string | string[]) => {
      setFormState((current) => ({ ...current, [field]: value }));
      if (field === "studentGroupIds" && Array.isArray(value)) {
        void syncMembersFromStudentGroups(value);
      }
      if (validationErrors[field]) {
        setValidationErrors((current) => {
          const next = { ...current };
          delete next[field];
          return next;
        });
      }
    },
    [setFormState, syncMembersFromStudentGroups, validationErrors]
  );

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    setEditedMembers([]);
    setExcludedStudentGroupMemberStudentProfileIds([]);
    setMemberPickerItems([]);
    setSelectedMemberKey("");
    resetSelection(true);
  }, [resetSelection]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    const restored = restoreFormState(groups);

    if (restored) {
      void loadGroupDetails(restored.id);
    }
  }, [groups, loadGroupDetails, restoreFormState]);

  const handleSelectGroup = useCallback(
    async (group: CourseGroupListItem) => {
      setValidationErrors({});
      selectEntity(group);
      try {
        await loadGroupDetails(group.id);
      } catch (error) {
        console.error("Error while loading course group details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow grupy kursu.");
      }
    },
    [loadGroupDetails, selectEntity]
  );

  const toListItem = useCallback((group: CourseGroup): CourseGroupListItem => ({
    id: group.id,
    courseId: group.courseId,
    courseCode: group.courseCode,
    courseTitle: group.courseTitle,
    name: group.name,
    studentGroupIds: group.studentGroups.map((studentGroup) => studentGroup.studentGroupId),
    studentProfileIds: group.members
      .filter((member) => member.isActive && member.studentProfileId !== null)
      .map((member) => member.studentProfileId!),
    studentGroupCount: group.studentGroups.length,
    memberCount: group.members.length,
    activeMemberCount: group.members.filter((member) => member.isActive).length,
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

    const manualMembers = editedMembers.filter((member) => !member.importedFromStudentGroup);
    const manualMemberStudentProfileIds = manualMembers
      .map((member) => member.studentProfileId)
      .filter((studentProfileId): studentProfileId is number => studentProfileId !== null);
    const manualMemberUserIds = manualMembers
      .filter((member) => member.studentProfileId === null)
      .map((member) => member.userId);

    const saveResult = await executeCrudActionWithResult({
      action: isCreatingNow
        ? async () =>
            courseGroupApi.createCourseGroup(
              toCreateCourseGroupRequest(
                formState,
                manualMemberStudentProfileIds,
                manualMemberUserIds,
                excludedStudentGroupMemberStudentProfileIds,
                []
              )
            )
        : async () =>
            courseGroupApi.updateCourseGroup(
              toUpdateCourseGroupRequest(
                formState,
                manualMemberStudentProfileIds,
                manualMemberUserIds,
                excludedStudentGroupMemberStudentProfileIds,
                []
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
    setGroups((current) =>
      isCreatingNow ? [item, ...current] : current.map((group) => (group.id === item.id ? item : group))
    );
    selectEntity(item);
    await loadGroupDetails(saved.id);

    if (isCreatingNow) {
      setSort("id", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
    }
  }, [editedMembers, excludedStudentGroupMemberStudentProfileIds, executeCrudActionWithResult, formState, loadGroupDetails, selectEntity, setSort, toListItem]);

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
      setEditedMembers([]);
      setExcludedStudentGroupMemberStudentProfileIds([]);
      resetSelection();
      await loadGroups();
    }
  }, [executeCrudAction, formState.id, loadGroups, resetSelection]);

  const handleAddMember = useCallback(
    (memberKey: string) => {
      if (!memberKey) {
        return;
      }

      const pickerItem = memberPickerItems.find((item) => getCourseGroupMemberKey(item) === memberKey);
      if (!pickerItem) {
        return;
      }

      if (editedMembers.some((member) => getCourseGroupMemberKey(member) === memberKey)) {
        return;
      }

      setEditedMembers((current) => [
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
    },
    [editedMembers, formState.id, formState.name, memberPickerItems]
  );

  const handleDeleteMember = useCallback(
    (memberId: number) => {
      setEditedMembers((current) => {
        const memberToRemove = current.find((member) => member.id === memberId);
        if (memberToRemove?.importedFromStudentGroup && memberToRemove.studentProfileId !== null) {
          setExcludedStudentGroupMemberStudentProfileIds((excluded) =>
            excluded.includes(memberToRemove.studentProfileId!)
              ? excluded
              : [...excluded, memberToRemove.studentProfileId!]
          );
        }

        return current.filter((member) => member.id !== memberId);
      });
    },
    []
  );

  useEffect(() => {
    if (!formState.courseId || (!isCreating && formState.id === null)) {
      return;
    }

    void courseGroupApi
      .getMemberPickerItems(formState.id ?? 0, formState.courseId)
      .then(setMemberPickerItems)
      .catch((error) => {
        console.error("Error while loading course group member picker:", error);
        setErrorMessage("Nie udalo sie pobrac listy uzytkownikow.");
      });
  }, [formState.courseId, formState.id, isCreating]);

  return {
    activeFilter,
    courses,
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
    selectedCourseId,
    selectedGroupId: selectedId,
    selectedMemberKey,
    setActiveFilter,
    setSearchText,
    setSelectedCourseId,
    setSelectedMemberKey,
    sortDirection,
    sortKey,
    studentGroups,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
