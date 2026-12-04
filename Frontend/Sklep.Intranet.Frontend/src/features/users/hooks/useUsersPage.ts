import { useCallback, useEffect, useMemo, useState } from "react";
import { userApi } from "@/features/users/api/userApi";
import {
  getCreateUserValidationResult,
  getPasswordValidationResult,
  getUserValidationResult,
  getUsersApiErrorMessage,
  toCreateUserRequest,
  toSetUserPasswordRequest,
  toUpdateUserRequest,
  toUserFormState,
} from "@/features/users/mappers/userMappers";
import {
  emptyUserFormState,
  initialUserFiltersState,
  numericUserSortKeys,
  type EditableUserField,
  type UserFormState,
  type UserSortDirection,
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
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

const descendingDefaultSortKeys: UserSortKey[] = ["id", "createDatetimeAt", ...numericUserSortKeys];

export function useUsersPage() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [availableRoles, setAvailableRoles] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<UserTab>("account");
  const [searchText, setSearchTextState] = useState(initialUserFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialUserFiltersState.searchText);
  const [activityStatus, setActivityStatusState] = useState(
    initialUserFiltersState.activityStatus
  );
  const [emailStatus, setEmailStatusState] = useState(initialUserFiltersState.emailStatus);
  const [hasBuyerProfile, setHasBuyerProfileState] = useState(
    initialUserFiltersState.hasBuyerProfile
  );
  const [includeDeleted, setIncludeDeletedState] = useState(
    initialUserFiltersState.includeDeleted
  );
  const [sortKey, setSortKey] = useState<UserSortKey>("createDatetimeAt");
  const [sortDirection, setSortDirection] = useState<UserSortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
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

  const resetToFirstPage = useCallback((update: () => void) => {
    update();
    setPage(1);
  }, []);

  const setSearchText = useCallback((value: string) => {
    setSearchTextState(value);
  }, []);
  const setActivityStatus = useCallback(
    (value: string) => resetToFirstPage(() => setActivityStatusState(value)),
    [resetToFirstPage]
  );
  const setEmailStatus = useCallback(
    (value: string) => resetToFirstPage(() => setEmailStatusState(value)),
    [resetToFirstPage]
  );
  const setHasBuyerProfile = useCallback(
    (value: string) => resetToFirstPage(() => setHasBuyerProfileState(value)),
    [resetToFirstPage]
  );
  const setIncludeDeleted = useCallback(
    (value: boolean) => resetToFirstPage(() => setIncludeDeletedState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: UserSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(descendingDefaultSortKeys.includes(nextSortKey) ? "desc" : "asc");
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

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await userApi.getUserList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        activityStatus: activityStatus || undefined,
        emailStatus: emailStatus || undefined,
        hasBuyerProfile: hasBuyerProfile || undefined,
        includeDeleted,
        sortKey,
        sortDirection,
      });
      setUsers(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading users:", error);
      setUsers(emptyPagedResult<UserListItem>().items);
      setTotalCount(0);
      setErrorMessage(getUsersApiErrorMessage(error, "Nie udało się pobrać użtkowników z API."));
    } finally {
      setIsLoading(false);
    }
  }, [
    activityStatus,
    emailStatus,
    hasBuyerProfile,
    includeDeleted,
    page,
    serverSearch,
    sortDirection,
    sortKey,
  ]);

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
    setSelectedUser(userToStore);
    selectEntity(userToStore);

    if (isNewUser) {
      setSortKey("createDatetimeAt");
      setSortDirection("desc");
      setPage(1);
    }

    await loadUsers();
  }, [executeCrudActionWithResult, formState, loadUsers, selectEntity]);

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
        await loadUsers();

        if (formState.id === null) {
          setSelectedUser(null);
          resetSelection();
          return;
        }

        try {
          const userDetails = await userApi.getUserFormById(formState.id);
          if (!includeDeleted && userDetails.isDeleted) {
            setSelectedUser(null);
            resetSelection();
            return;
          }

          setSelectedUser(userDetails);
          selectEntity(userDetails);
        } catch {
          setSelectedUser(null);
          resetSelection();
        }
      }
    },
    [executeCrudAction, formState.id, includeDeleted, loadUsers, resetSelection, selectEntity]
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
    filteredUsers: users,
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
    page,
    searchText,
    selectedUser,
    selectedUserId: selectedId,
    setActiveTab,
    setActivityStatus,
    setEmailStatus,
    setHasBuyerProfile,
    setIncludeDeleted,
    setPage,
    setSearchText,
    sortDirection,
    sortKey,
    totalCount,
    updateField,
    validationErrors,
  };
}
