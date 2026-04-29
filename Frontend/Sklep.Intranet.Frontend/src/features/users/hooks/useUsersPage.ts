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
import type { User } from "@/features/users/types/user";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const userSortComparators: Record<UserSortKey, (left: User, right: User) => number> = {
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
  const [users, setUsers] = useState<User[]>([]);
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
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const {
    formState,
    isCreating,
    resetSelection,
    restoreFormState,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<User, UserFormState, string>({
    emptyFormState: emptyUserFormState,
    getId: (user) => user.id,
    toFormState: toUserFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage, setSuccessMessage);
  const { isSaving: isChangingPassword, executeCrudAction: executePasswordAction } =
    useCrudActions(setErrorMessage);

  const filterUser = useCallback(
    (user: User) => {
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
  } = useSortableList<User, UserSortKey>({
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
      const data = await userApi.getAllUsers(includeDeleted);
      setUsers(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading users:", error);
      setErrorMessage("Nie udało się pobrać użtkowników z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [includeDeleted, syncSelection]);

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
    (user: User) => {
      setActiveTab("account");
      setValidationErrors({});
      selectEntity(user);
    },
    [selectEntity]
  );

  const handleCreate = useCallback(() => {
    setActiveTab("account");
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    restoreFormState(users);
  }, [restoreFormState, users]);

  const handleSave = useCallback(async () => {
    const validationResult =
      formState.id === null
        ? getCreateUserValidationResult(formState)
        : getUserValidationResult(formState);
    const isCreating = formState.id === null;
    const createdUserSnapshot = isCreating
      ? {
          userName: formState.userName.trim().toLowerCase(),
          email: formState.email.trim().toLowerCase(),
        }
      : null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      setActiveTab("account");
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => userApi.createUser(toCreateUserRequest(formState))
          : async () => userApi.updateUser(toUpdateUserRequest(formState)),
      errorMessage: "Nie udało się zapisać użtkownika.",
      getErrorMessage: (error) =>
        getUsersApiErrorMessage(error, "Nie udało się zapisać użtkownika."),
      logLabel: "saving user",
      successMessage: "zapisano pomyślnie",
    });

    if (wasSaved) {
      setValidationErrors({});
      let loadedUsers = await loadUsers();

      if (createdUserSnapshot) {
        const createdUser = loadedUsers.find(
          (user) =>
            user.userName.trim().toLowerCase() === createdUserSnapshot.userName &&
            user.email.trim().toLowerCase() === createdUserSnapshot.email
        );

        if (createdUser) {
          if (formState.roles.length > 0) {
            const rolesSaved = await executeCrudAction({
              action: async () =>
                userApi.updateUserRoles({ id: createdUser.id, roles: formState.roles }),
              errorMessage: "Nie udało się ustawić ról użtkownika.",
              getErrorMessage: (error) =>
                getUsersApiErrorMessage(error, "Nie udało się ustawić ról użtkownika."),
              logLabel: "setting user roles",
            });

            if (rolesSaved) {
              loadedUsers = await loadUsers();
            }
          }

          setActiveTab("account");
          const updatedCreatedUser =
            loadedUsers.find((user) => user.id === createdUser.id) ?? createdUser;
          selectEntity(updatedCreatedUser);
        }
      }

      if (formState.id !== null) {
        const selectedUser = loadedUsers.find((user) => user.id === formState.id) ?? null;
        if (selectedUser) {
          const currentRoles = selectedUser.roles ?? [];
          const requestedRoles = formState.roles ?? [];
          const normalize = (roles: string[]) =>
            roles.map((role) => role.trim().toLowerCase()).filter(Boolean).sort();

          const rolesChanged =
            JSON.stringify(normalize(currentRoles)) !== JSON.stringify(normalize(requestedRoles));

          if (rolesChanged) {
            await executeCrudAction({
              action: async () =>
                userApi.updateUserRoles({ id: selectedUser.id, roles: requestedRoles }),
              errorMessage: "Nie udało się zmienić ról użtkownika.",
              getErrorMessage: (error) =>
                getUsersApiErrorMessage(error, "Nie udało się zmienić ról użtkownika."),
              logLabel: "updating user roles",
            });

            await loadUsers();
          }
        }
      }
    }
  }, [executeCrudAction, formState, loadUsers, selectEntity]);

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
      }
    },
    [executeCrudAction, loadUsers]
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

  const selectedUser = users.find((user) => user.id === selectedId) ?? null;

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
    updateField,
    validationErrors,
  };
}
