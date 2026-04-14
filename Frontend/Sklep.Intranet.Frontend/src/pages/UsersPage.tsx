import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { userApi } from "../api/userApi";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import UserFilters from "../components/users/UserFilters";
import type {
  CreateUserRequest,
  SetUserPasswordRequest,
  UpdateUserRequest,
  User,
} from "../types/user";

type UserSortKey =
  | "id"
  | "userName"
  | "email"
  | "emailConfirmationLabel"
  | "status";
type SortDirection = "asc" | "desc";
type UserTab = "account" | "security" | "summary";

interface UserFormState {
  id: number | null;
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
  isDeleted: boolean;
}

const emptyFormState: UserFormState = {
  id: null,
  userName: "",
  email: "",
  password: "",
  confirmPassword: "",
  isEmailConfirmed: false,
  isActive: true,
  isDeleted: false,
};

const numericUserSortKeys: UserSortKey[] = ["id"];

function getUserStatusLabel(user: Pick<User, "isActive" | "isDeleted">) {
  if (user.isDeleted) {
    return "Usuniety";
  }

  return user.isActive ? "Aktywny" : "Nieaktywny";
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<UserTab>("account");
  const [formState, setFormState] = useState<UserFormState>(emptyFormState);
  const [searchText, setSearchText] = useState("");
  const [activityStatus, setActivityStatus] = useState("");
  const [emailStatus, setEmailStatus] = useState("");
  const [hasBuyerProfile, setHasBuyerProfile] = useState("");
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [sortKey, setSortKey] = useState<UserSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadUsers() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await userApi.getAllUsers(includeDeleted);
      setUsers(data);

      if (data.length > 0) {
        const selectedUser = data.find((user) => user.id === selectedUserId) ?? data[0];
        setSelectedUserId(selectedUser.id);
        fillFormFromUser(selectedUser);
      } else {
        setSelectedUserId(null);
        setFormState(emptyFormState);
      }
    } catch (error) {
      console.error("Error while loading users:", error);
      setErrorMessage("Nie udalo sie pobrac uzytkownikow z API.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, [includeDeleted]);

  function fillFormFromUser(user: User) {
    setFormState({
      id: user.id,
      userName: user.userName,
      email: user.email,
      password: "",
      confirmPassword: "",
      isEmailConfirmed: user.isEmailConfirmed,
      isActive: user.isActive,
      isDeleted: user.isDeleted,
    });
  }

  function handleSelectUser(user: User) {
    setSelectedUserId(user.id);
    fillFormFromUser(user);
  }

  function handleNewUser() {
    setSelectedUserId(null);
    setActiveTab("account");
    setFormState(emptyFormState);
  }

  function handleInputChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value, type } = event.target;
    const nextValue =
      type === "checkbox" && event.target instanceof HTMLInputElement
        ? event.target.checked
        : value;

    setFormState((previousState) => ({
      ...previousState,
      [name]: nextValue,
    }));
  }

  async function handleSave() {
    setIsSaving(true);
    setErrorMessage("");

    try {
      if (!formState.userName.trim() || !formState.email.trim()) {
        setErrorMessage("Login i e-mail sa wymagane.");
        return;
      }

      if (formState.id === null) {
        if (!formState.password || !formState.confirmPassword) {
          setErrorMessage("Haslo i potwierdzenie hasla sa wymagane przy tworzeniu.");
          return;
        }

        if (formState.password !== formState.confirmPassword) {
          setErrorMessage("Hasla nie sa takie same.");
          return;
        }

        const createRequest: CreateUserRequest = {
          userName: formState.userName.trim(),
          email: formState.email.trim(),
          password: formState.password,
          isEmailConfirmed: formState.isEmailConfirmed,
          isActive: formState.isActive,
        };

        await userApi.createUser(createRequest);
      } else {
        const updateRequest: UpdateUserRequest = {
          id: formState.id,
          userName: formState.userName.trim(),
          email: formState.email.trim(),
          isEmailConfirmed: formState.isEmailConfirmed,
          isActive: formState.isActive,
        };

        await userApi.updateUser(updateRequest);
      }

      await loadUsers();
    } catch (error) {
      console.error("Error while saving user:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie zapisac uzytkownika.");
      } else {
        setErrorMessage("Nie udalo sie zapisac uzytkownika.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSetPassword() {
    if (formState.id === null) {
      return;
    }

    setIsChangingPassword(true);
    setErrorMessage("");

    try {
      if (!formState.password || !formState.confirmPassword) {
        setErrorMessage("Podaj nowe haslo i jego potwierdzenie.");
        return;
      }

      const request: SetUserPasswordRequest = {
        id: formState.id,
        newPassword: formState.password,
        confirmPassword: formState.confirmPassword,
      };

      await userApi.setPassword(request);

      setFormState((previousState) => ({
        ...previousState,
        password: "",
        confirmPassword: "",
      }));
    } catch (error) {
      console.error("Error while setting password:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie ustawic hasla.");
      } else {
        setErrorMessage("Nie udalo sie ustawic hasla.");
      }
    } finally {
      setIsChangingPassword(false);
    }
  }

  async function handleAction(action: () => Promise<void>) {
    setIsSaving(true);
    setErrorMessage("");

    try {
      await action();
      await loadUsers();
    } catch (error) {
      console.error("Error while performing user action:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie wykonac akcji.");
      } else {
        setErrorMessage("Nie udalo sie wykonac akcji.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    const selectedUser = users.find((user) => user.id === selectedUserId);

    if (selectedUser) {
      fillFormFromUser(selectedUser);
      return;
    }

    setFormState(emptyFormState);
  }

  function handleSortChange(nextSortKey: UserSortKey) {
    if (sortKey === nextSortKey) {
      setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextSortKey);
    setSortDirection(numericUserSortKeys.includes(nextSortKey) ? "desc" : "asc");
  }

  const filteredUsers = useMemo(() => {
    const filtered = users.filter((user) => {
      const haystack =
        `${user.userName} ${user.email} ${getUserStatusLabel(user)} ${user.emailConfirmationLabel} ${user.buyerProfileFullName}`.toLowerCase();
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
    });

    return [...filtered].sort((left, right) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      if (sortKey === "id") {
        return (left.id - right.id) * direction;
      }

      if (sortKey === "status") {
        return getUserStatusLabel(left).localeCompare(getUserStatusLabel(right)) * direction;
      }

      return left[sortKey].localeCompare(right[sortKey]) * direction;
    });
  }, [users, searchText, activityStatus, emailStatus, hasBuyerProfile, sortKey, sortDirection]);

  const selectedUser = users.find((user) => user.id === selectedUserId) ?? null;

  return (
    <AdminPageLayout
      title="Panel uzytkownikow"
      description="Zarzadzaj kontami systemowymi, aktywnoscia, potwierdzeniem e-maila i haslami."
      errorMessage={errorMessage}
      detailsTitle={formState.id === null ? "Nowy uzytkownik" : "Edycja uzytkownika"}
      listTitle="Uzytkownicy"
      filters={
        <UserFilters
          searchText={searchText}
          onSearchTextChange={setSearchText}
          activityStatus={activityStatus}
          onActivityStatusChange={setActivityStatus}
          emailStatus={emailStatus}
          onEmailStatusChange={setEmailStatus}
          hasBuyerProfile={hasBuyerProfile}
          onHasBuyerProfileChange={setHasBuyerProfile}
          includeDeleted={includeDeleted}
          onIncludeDeletedChange={setIncludeDeleted}
          onRefresh={() => void loadUsers()}
        />
      }
      list={
        isLoading ? (
          <div className="empty-box">Ladowanie...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th><button className="sort-button" onClick={() => handleSortChange("id")}>Id{sortKey === "id" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("userName")}>Login{sortKey === "userName" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("email")}>E-mail{sortKey === "email" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("emailConfirmationLabel")}>Potwierdzenie{sortKey === "emailConfirmationLabel" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("status")}>Status{sortKey === "status" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th>Ostatnie logowanie</th>
                <th>Profil kupujacego</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className={selectedUserId === user.id ? "selected-row" : ""}
                  onClick={() => handleSelectUser(user)}
                >
                  <td>{user.id}</td>
                  <td>{user.userName}</td>
                  <td>{user.email}</td>
                  <td>{user.emailConfirmationLabel}</td>
                  <td>{getUserStatusLabel(user)}</td>
                  <td>{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "-"}</td>
                  <td>{user.hasBuyerProfile ? user.buyerProfileFullName || "Tak" : "Nie"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
      details={
        <div className="entity-editor">
          <div className="entity-editor-summary">
            <div>
              <p className="entity-editor-kicker">Uzytkownik</p>
              <h2 className="entity-editor-title">{formState.userName || "Nowy uzytkownik"}</h2>
            </div>

            <div className="entity-editor-stats">
              <div className="editor-stat-card">
                <span>Status</span>
                <strong>{selectedUser ? getUserStatusLabel(selectedUser) : getUserStatusLabel(formState)}</strong>
              </div>
              <div className="editor-stat-card">
                <span>E-mail</span>
                <strong>{selectedUser?.emailConfirmationLabel ?? (formState.isEmailConfirmed ? "Potwierdzony" : "Niepotwierdzony")}</strong>
              </div>
            </div>
          </div>

          <div className="editor-tabs" role="tablist" aria-label="Sekcje uzytkownika">
            <button
              className={`editor-tab ${activeTab === "account" ? "is-active" : ""}`}
              onClick={() => setActiveTab("account")}
            >
              Konto
            </button>
            <button
              className={`editor-tab ${activeTab === "security" ? "is-active" : ""}`}
              onClick={() => setActiveTab("security")}
            >
              Bezpieczenstwo
            </button>
            <button
              className={`editor-tab ${activeTab === "summary" ? "is-active" : ""}`}
              onClick={() => setActiveTab("summary")}
            >
              Podsumowanie
            </button>
          </div>

          {activeTab === "account" ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Dane konta</h3>
                <p>Podstawowe dane logowania i ustawienia konta systemowego.</p>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="userName">Login</label>
                  <input id="userName" name="userName" value={formState.userName} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="email">E-mail</label>
                  <input id="email" name="email" value={formState.email} onChange={handleInputChange} />
                </div>
                <label className="checkbox-field">
                  <input
                    name="isEmailConfirmed"
                    type="checkbox"
                    checked={formState.isEmailConfirmed}
                    onChange={handleInputChange}
                  />
                  Email potwierdzony
                </label>
                <label className="checkbox-field">
                  <input
                    name="isActive"
                    type="checkbox"
                    checked={formState.isActive}
                    onChange={handleInputChange}
                    disabled={formState.isDeleted}
                  />
                  Status aktywny
                </label>
              </div>

              {formState.id === null ? (
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="password">Haslo</label>
                    <input id="password" name="password" type="password" value={formState.password} onChange={handleInputChange} />
                  </div>
                  <div className="field">
                    <label htmlFor="confirmPassword">Potwierdz haslo</label>
                    <input id="confirmPassword" name="confirmPassword" type="password" value={formState.confirmPassword} onChange={handleInputChange} />
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}

          {activeTab === "security" ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Haslo i akcje</h3>
                <p>Status zmieniasz przez pole aktywnosci oraz akcje Usun i Przywroc.</p>
              </div>

              {formState.id !== null ? (
                <>
                  <div className="form-grid-2">
                    <div className="field">
                      <label htmlFor="password">Nowe haslo</label>
                      <input id="password" name="password" type="password" value={formState.password} onChange={handleInputChange} />
                    </div>
                    <div className="field">
                      <label htmlFor="confirmPassword">Potwierdz haslo</label>
                      <input id="confirmPassword" name="confirmPassword" type="password" value={formState.confirmPassword} onChange={handleInputChange} />
                    </div>
                  </div>

                  <div className="actions-row">
                    <button className="btn btn-primary" onClick={() => void handleSetPassword()} disabled={isChangingPassword}>
                      {isChangingPassword ? "Ustawianie..." : "Ustaw haslo"}
                    </button>
                    <button className="btn btn-primary" onClick={() => void handleAction(() => userApi.activateUser(formState.id!))} disabled={isSaving || formState.isDeleted || formState.isActive}>
                      Aktywuj
                    </button>
                    <button className="btn btn-secondary" onClick={() => void handleAction(() => userApi.deactivateUser(formState.id!))} disabled={isSaving || formState.isDeleted || !formState.isActive}>
                      Dezaktywuj
                    </button>
                    <button className="btn btn-primary" onClick={() => void handleAction(() => userApi.confirmEmail(formState.id!))} disabled={isSaving || formState.isEmailConfirmed}>
                      Potwierdz email
                    </button>
                    <button className="btn btn-secondary" onClick={() => void handleAction(() => userApi.unconfirmEmail(formState.id!))} disabled={isSaving || !formState.isEmailConfirmed}>
                      Cofnij potwierdzenie
                    </button>
                  </div>
                </>
              ) : (
                <div className="empty-box">Najpierw utworz uzytkownika, aby korzystac z akcji specjalnych.</div>
              )}
            </section>
          ) : null}

          {activeTab === "summary" ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Podsumowanie</h3>
                <p>Najwazniejsze informacje i powiazania konta.</p>
              </div>

              <div className="summary-grid">
                <div className="summary-card">
                  <span>Status</span>
                  <strong>{selectedUser ? getUserStatusLabel(selectedUser) : "-"}</strong>
                </div>
                <div className="summary-card">
                  <span>Ostatnie logowanie</span>
                  <strong>{selectedUser?.lastLoginAt ? new Date(selectedUser.lastLoginAt).toLocaleDateString() : "-"}</strong>
                </div>
                <div className="summary-card">
                  <span>Profil kupujacego</span>
                  <strong>{selectedUser?.hasBuyerProfile ? "Tak" : "Nie"}</strong>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>Data utworzenia</label>
                  <input value={selectedUser ? new Date(selectedUser.createDatetimeAt).toLocaleString() : "-"} readOnly />
                </div>
                <div className="field">
                  <label>Powiazany profil kupujacego</label>
                  <input value={selectedUser?.buyerProfileFullName || "-"} readOnly />
                </div>
              </div>
            </section>
          ) : null}

          <div className="editor-footer-actions">
            <button className="btn btn-success" onClick={() => void handleSave()} disabled={isSaving || isChangingPassword}>
              {isSaving ? "Zapisywanie..." : "Zapisz"}
            </button>
            <button className="btn btn-secondary" onClick={handleCancel} disabled={isSaving || isChangingPassword}>
              Anuluj
            </button>
            <button className="btn btn-primary" onClick={handleNewUser} disabled={isSaving || isChangingPassword}>
              Nowy
            </button>
            {formState.id !== null && !formState.isDeleted ? (
              <button
                className="btn btn-danger"
                onClick={() => void handleAction(() => userApi.deleteUser(formState.id!))}
                disabled={isSaving || isChangingPassword}
              >
                Usun
              </button>
            ) : null}
            {formState.id !== null && formState.isDeleted ? (
              <button
                className="btn btn-primary"
                onClick={() => void handleAction(() => userApi.restoreUser(formState.id!))}
                disabled={isSaving || isChangingPassword}
              >
                Przywroc
              </button>
            ) : null}
          </div>
        </div>
      }
    />
  );
}
