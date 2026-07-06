import { useCallback, useEffect, useState } from "react";
import { userApi } from "@/features/users/api/userApi";
import {
  getCreateUserValidationResult,
  getPasswordValidationResult,
  getUserStatusLabel,
  getUserValidationResult,
  getUsersApiErrorMessage,
  toCreateUserRequest,
  toSetUserPasswordRequest,
  toUserListItem,
  toUpdateUserRequest,
  toUserFormState,
} from "@/features/users/mappers/userMappers";
import {
  emptyUserFormState,
  initialUserFiltersState,
  numericUserSortKeys,
  type EditableUserField,
  type UserFormState,
  type UserSortKey,
  type UserTab,
} from "@/features/users/types/userForm";
import type { User, UserListItem } from "@/features/users/types/user";
import {
  normalizeRolesForAssignment,
  toggleUserRole,
} from "@/features/users/utils/userRoleRules";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const userSortComparators: Record<UserSortKey, (left: UserListItem, right: UserListItem) => number> = {
  id: (left, right) => left.id.localeCompare(right.id),
  userName: (left, right) => left.userName.localeCompare(right.userName),
  email: (left, right) => left.email.localeCompare(right.email),
  rolesLabel: (left, right) => left.rolesLabel.localeCompare(right.rolesLabel),
  emailConfirmationLabel: (left, right) =>
    left.emailConfirmationLabel.localeCompare(right.emailConfirmationLabel),
  createDatetimeAt: (left, right) =>
    new Date(left.createDatetimeAt).getTime() - new Date(right.createDatetimeAt).getTime(),
  status: (left, right) => getUserStatusLabel(left).localeCompare(getUserStatusLabel(right)),
};

export function useUsersPage() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [availableRoles, setAvailableRoles] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<UserTab>("account");
  const [searchText, setSearchText] = useState(initialUserFiltersState.searchText);
  const [activityStatus, setActivityStatus] = useState(
    initialUserFiltersState.activityStatus
  );
  const [emailStatus, setEmailStatus] = useState(initialUserFiltersState.emailStatus);
  const [hasBuyerProfile, setHasBuyerProfile] = useState(
    initialUserFiltersState.hasBuyerProfile
  );
  const [includeDeleted, setIncludeDeleted] = useState(
    initialUserFiltersState.includeDeleted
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
  } = useSelectedEntity<User, UserFormState, string>({
    emptyFormState: emptyUserFormState,
    getId: (user) => user.id,
    toFormState: toUserFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );
  const { isSaving: isChangingPassword, executeCrudAction: executePasswordAction } =
    useCrudActions(setErrorMessage);

  const filterUser = useCallback(
    (user: UserListItem) => {
      const haystack = [
        user.userName,
        user.email,
        user.rolesLabel,
        getUserStatusLabel(user),
        user.emailConfirmationLabel,
        user.buyerProfileFullName,
      ]
        .join(" ")
        .toLowerCase();

      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesActivity =
        !activityStatus ||
        (activityStatus === "active" && user.isActive) ||
        (activityStatus === "inactive" && !user.isActive);
      const matchesEmail =
        !emailStatus ||
        (emailStatus === "confirmed" && user.isEmailConfirmed) ||
        (emailStatus === "unconfirmed" && !user.isEmailConfirmed);
      const matchesBuyerProfile =
        !hasBuyerProfile ||
        (hasBuyerProfile === "yes" && user.hasBuyerProfile) ||
        (hasBuyerProfile === "no" && !user.hasBuyerProfile);

      return matchesText && matchesActivity && matchesEmail && matchesBuyerProfile;
    },
    [activityStatus, emailStatus, hasBuyerProfile, searchText]
  );

  const {
    items: filteredUsers,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<UserListItem, UserSortKey>({
    compareMap: userSortComparators,
    filterItem: filterUser,
    initialSortDirection: "desc",
    initialSortKey: "createDatetimeAt",
    items: users,
    numericKeys: numericUserSortKeys,
  });

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await userApi.getUserList(includeDeleted);
      setUsers(data);
      return data;
    } catch (error) {
      console.error("Error while loading users:", error);
      setErrorMessage("Nie udało się pobrać użtkowników z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [includeDeleted]);

  const loadAvailableRoles = useCallback(async () => {
    try {
      const roles = await userApi.getAvailableRoles();
      setAvailableRoles(roles);
    } catch (error) {
      console.error("Error while loading available roles:", error);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    void loadAvailableRoles();
  }, [loadAvailableRoles]);

  const updateField = useCallback(
    <TField extends EditableUserField>(field: TField, value: UserFormState[TField]) => {
      setFormState((currentFormState) => {
        const nextFormState = {
          ...currentFormState,
          [field]: value,
        };
        if (Object.keys(validationErrors).length > 0) {
          const validationResult =
            nextFormState.id === null
              ? getCreateUserValidationResult(nextFormState)
              : getUserValidationResult(nextFormState);
          setValidationErrors(validationResult.fieldErrors);
          setErrorMessage(validationResult.message);
        }

        return nextFormState;
      });
    },
    [setFormState, validationErrors]
  );

  const handleSelectUser = useCallback(
    async (user: UserListItem) => {
      setActiveTab("account");
      setValidationErrors({});
      setErrorMessage("");

      try {
        const userDetails = await userApi.getUserFormById(user.id);
        setSelectedUser(userDetails);
        selectEntity(userDetails);
      } catch (error) {
        console.error("Error while loading user details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow uzytkownika z API.");
      }
    },
    [selectEntity]
  );

  const handleCreate = useCallback(() => {
    setActiveTab("account");
    setValidationErrors({});
    setSelectedUser(null);
    resetSelection(true);
  }, [resetSelection]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    if (selectedUser) {
      selectEntity(selectedUser);
      return;
    }

    resetSelection();
  }, [resetSelection, selectEntity, selectedUser]);

  const handleSave = useCallback(async () => {
    const validationResult =
      formState.id === null
        ? getCreateUserValidationResult(formState)
        : getUserValidationResult(formState);
    const isNewUser = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      setActiveTab("account");
      return;
    }

    const { data: savedUser, wasSuccessful } = await executeCrudActionWithResult({
      action:
        isNewUser
          ? async () => userApi.createUser(toCreateUserRequest(formState))
          : async () => userApi.updateUser(toUpdateUserRequest(formState)),
      errorMessage: "Nie udało się zapisać użtkownika.",
      getErrorMessage: (error) =>
        getUsersApiErrorMessage(error, "Nie udało się zapisać użtkownika."),
      logLabel: "saving user",
      successMessage: "zapisano pomyślnie",
    });

    if (!wasSuccessful || !savedUser) {
      return;
    }

    let userToStore = savedUser;
    const requestedRoles = normalizeRolesForAssignment(formState.roles ?? []);
    const normalizeRoles = (roles: string[]) =>
      roles.map((role) => role.trim().toLowerCase()).filter(Boolean).sort();
    const rolesChanged =
      isNewUser
        ? requestedRoles.length > 0
        : JSON.stringify(normalizeRoles(savedUser.roles ?? [])) !==
          JSON.stringify(normalizeRoles(requestedRoles));

    if (rolesChanged) {
      const { data: userWithRoles, wasSuccessful: wereRolesSaved } =
        await executeCrudActionWithResult({
          action: async () => userApi.updateUserRoles({ id: savedUser.id, roles: requestedRoles }),
          errorMessage: isNewUser
            ? "Nie udalo sie ustawic rol uzytkownika."
            : "Nie udalo sie zmienic rol uzytkownika.",
          getErrorMessage: (error) =>
            getUsersApiErrorMessage(
              error,
              isNewUser
                ? "Nie udalo sie ustawic rol uzytkownika."
                : "Nie udalo sie zmienic rol uzytkownika."
            ),
          logLabel: isNewUser ? "setting user roles" : "updating user roles",
          successMessage: "zapisano pomyslnie",
        });

      if (!wereRolesSaved || !userWithRoles) {
        return;
      }

      userToStore = userWithRoles;
    }

    setValidationErrors({});
    const userListItem = toUserListItem(userToStore);
    setUsers((currentUsers) =>
      isNewUser
        ? [userListItem, ...currentUsers.filter((user) => user.id !== userToStore.id)]
        : currentUsers.map((user) => (user.id === userToStore.id ? userListItem : user))
    );

    if (isNewUser) {
      setSort("createDatetimeAt", "desc");
      setTableResetToFirstPageKey((current) => current + 1);
    }

    setSelectedUser(userToStore);
    selectEntity(userToStore);
  }, [executeCrudActionWithResult, formState, selectEntity, setSort]);

  const handleSetPassword = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const validationResult = getPasswordValidationResult(formState);
    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      setActiveTab("security");
      return;
    }

    const wasSaved = await executePasswordAction({
      action: async () => userApi.setPassword(toSetUserPasswordRequest(formState)),
      errorMessage: "Nie udało się ustawić hasła.",
      getErrorMessage: (error) =>
        getUsersApiErrorMessage(error, "Nie udało się ustawić hasła."),
      logLabel: "setting user password",
    });

    if (wasSaved) {
      setValidationErrors({});
      setFormState((currentFormState) => ({
        ...currentFormState,
        password: "",
        confirmPassword: "",
      }));
    }
  }, [executePasswordAction, formState, setFormState]);

  const executeUserAction = useCallback(
    async (action: () => Promise<void>, fallbackMessage: string) => {
      const wasSaved = await executeCrudAction({
        action,
        errorMessage: fallbackMessage,
        getErrorMessage: (error) => getUsersApiErrorMessage(error, fallbackMessage),
        logLabel: "performing user action",
      });

      if (wasSaved) {
        const refreshedUsers = await loadUsers();

        if (formState.id !== null && refreshedUsers.some((user) => user.id === formState.id)) {
          const userDetails = await userApi.getUserFormById(formState.id);
          setSelectedUser(userDetails);
          selectEntity(userDetails);
          return;
        }

        setSelectedUser(null);
        resetSelection();
      }
    },
    [executeCrudAction, formState.id, loadUsers, resetSelection, selectEntity]
  );

  const handleActivate = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.activateUser(formState.id!),
      "Nie udało się aktywować użtkownika."
    );
  }, [executeUserAction, formState.id]);

  const handleDeactivate = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.deactivateUser(formState.id!),
      "Nie udało się dezaktywować użtkownika."
    );
  }, [executeUserAction, formState.id]);

  const handleConfirmEmail = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.confirmEmail(formState.id!),
      "Nie udało się potwierdzić adresu e-mail."
    );
  }, [executeUserAction, formState.id]);

  const handleUnconfirmEmail = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.unconfirmEmail(formState.id!),
      "Nie udało się cofnąć potwierdzenia e-mail."
    );
  }, [executeUserAction, formState.id]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.deleteUser(formState.id!),
      "Nie udało się usunąć użtkownika."
    );
  }, [executeUserAction, formState.id]);

  const handleRestore = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.restoreUser(formState.id!),
      "Nie udało się przywrócić użtkownika."
    );
  }, [executeUserAction, formState.id]);

  const handleToggleRole = useCallback((role: string, checked: boolean) => {
    setFormState((current) => ({
      ...current,
      roles: toggleUserRole(current.roles, role, checked),
    }));
  }, []);

  return {
    activeTab,
    activityStatus,
    availableRoles,
    emailStatus,
    errorMessage,
    successMessage,
    filteredUsers,
    formState,
    handleActivate,
    handleCancel,
    handleConfirmEmail,
    handleCreate,
    handleDeactivate,
    handleDelete,
    handleRestore,
    handleSave,
    handleSelectUser,
    handleSetPassword,
    handleSortChange,
    handleToggleRole,
    handleUnconfirmEmail,
    hasBuyerProfile,
    includeDeleted,
    isCreating,
    isChangingPassword,
    isLoading,
    isSaving,
    loadUsers,
    searchText,
    selectedUser,
    selectedUserId: selectedId,
    setActiveTab,
    setActivityStatus,
    setEmailStatus,
    setHasBuyerProfile,
    setIncludeDeleted,
    setSearchText,
    sortDirection,
    sortKey,
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
  };
}
