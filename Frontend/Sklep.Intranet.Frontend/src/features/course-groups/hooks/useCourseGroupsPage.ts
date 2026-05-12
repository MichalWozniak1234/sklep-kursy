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

export function useCourseGroupsPage() {
  const [groups, setGroups] = useState<CourseGroupListItem[]>([]);
  const [selectedGroupDetails, setSelectedGroupDetails] = useState<CourseGroup | null>(null);
  const [memberPickerItems, setMemberPickerItems] = useState<CourseGroupMemberPickerItem[]>([]);
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [studentGroups, setStudentGroups] = useState<StudentGroupListItem[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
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
    const picker = await courseGroupApi.getMemberPickerItems(groupId);
    setSelectedGroupDetails(details);
    setMemberPickerItems(picker);
    setSelectedUserId("");
    setFormState(toCourseGroupFormState(details));
    return details;
  }, [setFormState]);

  useEffect(() => {
    void loadReferenceData();
    void loadGroups();
  }, [loadGroups, loadReferenceData]);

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
    setSelectedGroupDetails(null);
    setMemberPickerItems([]);
    setSelectedUserId("");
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

    const saveResult = await executeCrudActionWithResult({
      action: isCreatingNow
        ? async () => courseGroupApi.createCourseGroup(toCreateCourseGroupRequest(formState))
        : async () => courseGroupApi.updateCourseGroup(toUpdateCourseGroupRequest(formState)),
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
    setSelectedGroupDetails(saved);
    setGroups((current) =>
      isCreatingNow ? [item, ...current] : current.map((group) => (group.id === item.id ? item : group))
    );
    selectEntity(item);
    await loadGroupDetails(saved.id);

    if (isCreatingNow) {
      setSort("id", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
    }
  }, [executeCrudActionWithResult, formState, loadGroupDetails, selectEntity, setSort, toListItem]);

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

      const pickerItem = memberPickerItems.find((item) => item.userId === userId);
      const wasAdded = await executeCrudAction({
        action: async () => {
          await courseGroupApi.addMember(formState.id!, {
            userId,
            enrollmentId: pickerItem?.enrollmentId ?? null,
            importedFromStudentGroup: false,
          });
        },
        errorMessage: "Nie udalo sie dodac czlonka grupy kursu.",
        getErrorMessage: (error) =>
          getCourseGroupsApiErrorMessage(error, "Nie udalo sie dodac czlonka grupy kursu."),
        logLabel: "adding course group member",
        successMessage: "dodano czlonka grupy",
      });

      if (wasAdded) {
        await loadGroupDetails(formState.id);
        await loadGroups();
      }
    },
    [executeCrudAction, formState.id, loadGroupDetails, loadGroups, memberPickerItems]
  );

  const handleDeleteMember = useCallback(
    async (memberId: number) => {
      if (formState.id === null) {
        return;
      }

      const wasDeleted = await executeCrudAction({
        action: async () => courseGroupApi.deleteMember(formState.id!, memberId),
        errorMessage: "Nie udalo sie usunac czlonka grupy kursu.",
        getErrorMessage: (error) =>
          getCourseGroupsApiErrorMessage(error, "Nie udalo sie usunac czlonka grupy kursu."),
        logLabel: "deleting course group member",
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
    members: selectedGroupDetails?.members ?? [],
    onSelectGroup: handleSelectGroup,
    searchText,
    selectedCourseId,
    selectedGroupId: selectedId,
    selectedGroupStudentGroups: selectedGroupDetails?.studentGroups ?? [],
    selectedUserId,
    setActiveFilter,
    setSearchText,
    setSelectedCourseId,
    setSelectedUserId,
    sortDirection,
    sortKey,
    studentGroups,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
