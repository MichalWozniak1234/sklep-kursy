import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { getUserStatusLabel } from "@/features/users/mappers/userMappers";
import type { User } from "@/features/users/types/user";
import type {
  EditableUserField,
  UserFormState,
  UserTab,
} from "@/features/users/types/userForm";
import {
  getUserRoleHint,
  isEmployeeRoleLocked,
  sortRolesForDisplay,
} from "@/features/users/utils/userRoleRules";
import { formatDate, formatDateTime } from "@/utils/format";

interface UserFormProps {
  activeTab: UserTab;
  availableRoles: string[];
  formState: UserFormState;
  isCreating: boolean;
  isChangingPassword: boolean;
  isSaving: boolean;
  onActivate: () => void;
  onCancel: () => void;
  onConfirmEmail: () => void;
  onDeactivate: () => void;
  onDelete: () => void;
  onRestore: () => void;
  onSave: () => void;
  onSetPassword: () => void;
  onTabChange: (tab: UserTab) => void;
  onToggleRole: (role: string, checked: boolean) => void;
  onUnconfirmEmail: () => void;
  onUpdateField: <TField extends EditableUserField>(
    field: TField,
    value: UserFormState[TField]
  ) => void;
  selectedUser: User | null;
  validationErrors: Record<string, string>;
}

const tabs: { key: UserTab; label: string }[] = [
  { key: "account", label: "Konto" },
  { key: "security", label: "Bezpieczenstwo" },
  { key: "summary", label: "Podsumowanie" },
];

export default function UserForm({
  activeTab,
  availableRoles,
  formState,
  isCreating,
  isChangingPassword,
  isSaving,
  onActivate,
  onCancel,
  onConfirmEmail,
  onDeactivate,
  onDelete,
  onRestore,
  onSave,
  onSetPassword,
  onTabChange,
  onToggleRole,
  onUnconfirmEmail,
  onUpdateField,
  selectedUser,
  validationErrors,
}: UserFormProps) {
  const employeeRoleLocked = isEmployeeRoleLocked(formState.roles);
  const displayRoles = sortRolesForDisplay(availableRoles);

  if (!selectedUser && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Użtkownik</p>
          <h2 className="entity-editor-title">{formState.userName || "Nowy użtkownik"}</h2>
        </div>

        <div className="entity-editor-stats">
          <div className="editor-stat-card">
            <span>Status</span>
            <strong>
              {selectedUser ? getUserStatusLabel(selectedUser) : getUserStatusLabel(formState)}
            </strong>
          </div>
          <div className="editor-stat-card">
            <span>E-mail</span>
            <strong>
              {selectedUser?.emailConfirmationLabel ??
                (formState.isEmailConfirmed ? "Potwierdzony" : "Niepotwierdzony")}
            </strong>
          </div>
        </div>
      </div>

      <div className="editor-tabs" role="tablist" aria-label="Sekcje użtkownika">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`editor-tab ${activeTab === tab.key ? "is-active" : ""}`}
            onClick={() => onTabChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "account" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Dane konta</h3>
            <p>Podstawowe dane logowania i ustawienia konta systemowego.</p>
          </div>

          <div className="form-grid-2">
            <Input
              error={validationErrors.userName}
              id="userName"
              label="Login"
              onValueChange={(value) => onUpdateField("userName", value)}
              value={formState.userName}
            />
            <Input
              error={validationErrors.email}
              id="email"
              label="E-mail"
              onValueChange={(value) => onUpdateField("email", value)}
              value={formState.email}
            />
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={formState.isEmailConfirmed}
                onChange={(event) => onUpdateField("isEmailConfirmed", event.target.checked)}
              />
              Email potwierdzony
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={formState.isActive}
                disabled={formState.isDeleted}
                onChange={(event) => onUpdateField("isActive", event.target.checked)}
              />
              Status aktywny
            </label>
          </div>

          {formState.id === null ? (
            <div className="form-grid-2">
              <Input
                error={validationErrors.password}
                id="password"
                label="Hasło"
                onValueChange={(value) => onUpdateField("password", value)}
                type="password"
                value={formState.password}
              />
              <Input
                error={validationErrors.confirmPassword}
                id="confirmPassword"
                label="Potwierdz hasło"
                onValueChange={(value) => onUpdateField("confirmPassword", value)}
                type="password"
                value={formState.confirmPassword}
              />
            </div>
          ) : null}

          <div className="form-section">
            <h3>Role</h3>
            <p className="form-hint">
              Możesz przypisać wiele ról. Rola Kadry wymaga także roli Employee (pracownik portalu).
            </p>
            <div className="checkbox-list">
              {displayRoles.map((role) => {
                const checked = formState.roles.includes(role);
                const disabled = role === "Employee" && employeeRoleLocked;

                return (
                  <label className="checkbox-row" key={role}>
                    <input
                      checked={checked}
                      disabled={disabled}
                      onChange={(event) => onToggleRole(role, event.target.checked)}
                      type="checkbox"
                    />
                    <span className="checkbox-row-text">
                      <strong>{role}</strong>
                      <span className="form-hint">{getUserRoleHint(role)}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {activeTab === "security" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Hasło i akcje</h3>
            <p>Status zmieniasz przez pole aktywności oraz akcje Usuń i Przywróć.</p>
          </div>

          {formState.id !== null ? (
            <>
              <div className="form-grid-2">
                <Input
                  error={activeTab === "security" ? validationErrors.password : undefined}
                  id="securityPassword"
                  label="Nowe hasło"
                  onValueChange={(value) => onUpdateField("password", value)}
                  type="password"
                  value={formState.password}
                />
                <Input
                  error={activeTab === "security" ? validationErrors.confirmPassword : undefined}
                  id="securityConfirmPassword"
                  label="Potwierdz hasło"
                  onValueChange={(value) => onUpdateField("confirmPassword", value)}
                  type="password"
                  value={formState.confirmPassword}
                />
              </div>

              <div className="actions-row">
                <Button onClick={onSetPassword} disabled={isChangingPassword}>
                  {isChangingPassword ? "Ustawianie..." : "Ustaw hasło"}
                </Button>
                <Button
                  onClick={onActivate}
                  disabled={isSaving || formState.isDeleted || formState.isActive}
                >
                  Aktywuj
                </Button>
                <Button
                  variant="secondary"
                  onClick={onDeactivate}
                  disabled={isSaving || formState.isDeleted || !formState.isActive}
                >
                  Dezaktywuj
                </Button>
                <Button
                  onClick={onConfirmEmail}
                  disabled={isSaving || formState.isEmailConfirmed}
                >
                  Potwierdz email
                </Button>
                <Button
                  variant="secondary"
                  onClick={onUnconfirmEmail}
                  disabled={isSaving || !formState.isEmailConfirmed}
                >
                  Cofnij potwierdzenie
                </Button>
              </div>
            </>
          ) : (
            <div className="empty-box">
              Najpierw utwórz użytkownika, aby korzystać z akcji specjalnych.
            </div>
          )}
        </section>
      ) : null}

      {activeTab === "summary" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Podsumowanie</h3>
            <p>Najważniejsze informacje i powiązania konta.</p>
          </div>

          <div className="summary-grid">
            <div className="summary-card">
              <span>Status</span>
              <strong>{selectedUser ? getUserStatusLabel(selectedUser) : "-"}</strong>
            </div>
            <div className="summary-card">
              <span>Role</span>
              <strong>
                {selectedUser?.rolesLabel ||
                  (formState.roles.length > 0 ? formState.roles.join(", ") : "-")}
              </strong>
            </div>
            <div className="summary-card">
              <span>Ostatnie logowanie</span>
              <strong>{formatDate(selectedUser?.lastLoginAt)}</strong>
            </div>
            <div className="summary-card">
              <span>Profil kupującego</span>
              <strong>{selectedUser?.hasBuyerProfile ? "Tak" : "Nie"}</strong>
            </div>
          </div>

          <div className="form-grid-2">
            <Input
              label="Data utwórzenia"
              readOnly
              value={formatDateTime(selectedUser?.createDatetimeAt)}
            />
            <Input
              label="Przypisane role"
              readOnly
              value={selectedUser?.rolesLabel || "-"}
            />
          </div>

          <div className="form-grid-2">
            <Input
              label="Powiązany profil kupującego"
              readOnly
              value={selectedUser?.buyerProfileFullName || "-"}
            />
          </div>
        </section>
      ) : null}

      <div className="editor-footer-actions">
        <Button
          variant="success"
          onClick={onSave}
          disabled={isSaving || isChangingPassword}
        >
          {isSaving ? "Zapisywanie..." : "Zapisz"}
        </Button>
        <Button
          variant="secondary"
          onClick={onCancel}
          disabled={isSaving || isChangingPassword}
        >
          Anuluj
        </Button>
        {formState.id !== null && !formState.isDeleted ? (
          <Button
            variant="danger"
            onClick={onDelete}
            disabled={isSaving || isChangingPassword}
          >
            Usuń
          </Button>
        ) : null}
        {formState.id !== null && formState.isDeleted ? (
          <Button
            onClick={onRestore}
            disabled={isSaving || isChangingPassword}
          >
            Przywróć
          </Button>
        ) : null}
      </div>
    </div>
  );
}
