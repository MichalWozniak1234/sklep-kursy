import { useCallback, useEffect, useState } from "react";
import { userApi } from "@/features/users/api/userApi";
import {
  getCreateUserValidationError,
  getPasswordValidationError,
  getUserStatusLabel,
  getUserValidationError,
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
  id: (left, right) => left.id - right.id,
  userName: (left, right) => left.userName.localeCompare(right.userName),
  email: (left, right) => left.email.localeCompare(right.email),
  emailConfirmationLabel: (left, right) =>
    left.emailConfirmationLabel.localeCompare(right.emailConfirmationLabel),
  status: (left, right) => getUserStatusLabel(left).localeCompare(getUserStatusLabel(right)),
};

export function useUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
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

  const {
    formState,
    isCreating,
    resetSelection,
    restoreFormState,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<User, UserFormState, number>({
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
    initialSortKey: "id",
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
      setErrorMessage("Nie udalo sie pobrac uzytkownikow z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [includeDeleted, syncSelection]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const updateField = useCallback(
    <TField extends EditableUserField>(field: TField, value: UserFormState[TField]) => {
      setFormState((currentFormState) => ({
        ...currentFormState,
        [field]: value,
      }));
    },
    [setFormState]
  );

  const handleSelectUser = useCallback(
    (user: User) => {
      setActiveTab("account");
      selectEntity(user);
    },
    [selectEntity]
  );

  const handleCreate = useCallback(() => {
    setActiveTab("account");
    resetSelection(true);
  }, [resetSelection]);

  const handleCancel = useCallback(() => {
    restoreFormState(users);
  }, [restoreFormState, users]);

  const handleSave = useCallback(async () => {
    const validationError =
      formState.id === null
        ? getCreateUserValidationError(formState)
        : getUserValidationError(formState);
    const isCreating = formState.id === null;
    const createdUserSnapshot = isCreating
      ? {
          userName: formState.userName.trim().toLowerCase(),
          email: formState.email.trim().toLowerCase(),
        }
      : null;

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => userApi.createUser(toCreateUserRequest(formState))
          : async () => userApi.updateUser(toUpdateUserRequest(formState)),
      errorMessage: "Nie udalo sie zapisac uzytkownika.",
      getErrorMessage: (error) =>
        getUsersApiErrorMessage(error, "Nie udalo sie zapisac uzytkownika."),
      logLabel: "saving user",
      successMessage: "zapisano pomyslnie",
    });

    if (wasSaved) {
      const loadedUsers = await loadUsers();

      if (createdUserSnapshot) {
        const createdUser = loadedUsers.find(
          (user) =>
            user.userName.trim().toLowerCase() === createdUserSnapshot.userName &&
            user.email.trim().toLowerCase() === createdUserSnapshot.email
        );

        if (createdUser) {
          setActiveTab("account");
          selectEntity(createdUser);
        }
      }
    }
  }, [executeCrudAction, formState, loadUsers, selectEntity]);

  const handleSetPassword = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const validationError = getPasswordValidationError(formState);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const wasSaved = await executePasswordAction({
      action: async () => userApi.setPassword(toSetUserPasswordRequest(formState)),
      errorMessage: "Nie udalo sie ustawic hasla.",
      getErrorMessage: (error) =>
        getUsersApiErrorMessage(error, "Nie udalo sie ustawic hasla."),
      logLabel: "setting user password",
    });

    if (wasSaved) {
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
      "Nie udalo sie aktywowac uzytkownika."
    );
  }, [executeUserAction, formState.id]);

  const handleDeactivate = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.deactivateUser(formState.id!),
      "Nie udalo sie dezaktywowac uzytkownika."
    );
  }, [executeUserAction, formState.id]);

  const handleConfirmEmail = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.confirmEmail(formState.id!),
      "Nie udalo sie potwierdzic adresu e-mail."
    );
  }, [executeUserAction, formState.id]);

  const handleUnconfirmEmail = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.unconfirmEmail(formState.id!),
      "Nie udalo sie cofnac potwierdzenia e-mail."
    );
  }, [executeUserAction, formState.id]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.deleteUser(formState.id!),
      "Nie udalo sie usunac uzytkownika."
    );
  }, [executeUserAction, formState.id]);

  const handleRestore = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    await executeUserAction(
      () => userApi.restoreUser(formState.id!),
      "Nie udalo sie przywrocic uzytkownika."
    );
  }, [executeUserAction, formState.id]);

  const selectedUser = users.find((user) => user.id === selectedId) ?? null;

  return {
    activeTab,
    activityStatus,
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
  };
}
