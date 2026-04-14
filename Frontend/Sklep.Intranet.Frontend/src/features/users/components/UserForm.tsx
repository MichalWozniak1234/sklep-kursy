import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { getUserStatusLabel } from "@/features/users/mappers/userMappers";
import type { User } from "@/features/users/types/user";
import type {
  EditableUserField,
  UserFormState,
  UserTab,
} from "@/features/users/types/userForm";

interface UserFormProps {
  activeTab: UserTab;
  formState: UserFormState;
  isChangingPassword: boolean;
  isSaving: boolean;
  onActivate: () => void;
  onCancel: () => void;
  onConfirmEmail: () => void;
  onCreate: () => void;
  onDeactivate: () => void;
  onDelete: () => void;
  onRestore: () => void;
  onSave: () => void;
  onSetPassword: () => void;
  onTabChange: (tab: UserTab) => void;
  onUnconfirmEmail: () => void;
  onUpdateField: <TField extends EditableUserField>(
    field: TField,
    value: UserFormState[TField]
  ) => void;
  selectedUser: User | null;
}

const tabs: { key: UserTab; label: string }[] = [
  { key: "account", label: "Konto" },
  { key: "security", label: "Bezpieczenstwo" },
  { key: "summary", label: "Podsumowanie" },
];

export default function UserForm({
  activeTab,
  formState,
  isChangingPassword,
  isSaving,
  onActivate,
  onCancel,
  onConfirmEmail,
  onCreate,
  onDeactivate,
  onDelete,
  onRestore,
  onSave,
  onSetPassword,
  onTabChange,
  onUnconfirmEmail,
  onUpdateField,
  selectedUser,
}: UserFormProps) {
  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Uzytkownik</p>
          <h2 className="entity-editor-title">{formState.userName || "Nowy uzytkownik"}</h2>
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

      <div className="editor-tabs" role="tablist" aria-label="Sekcje uzytkownika">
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
              id="userName"
              label="Login"
              onValueChange={(value) => onUpdateField("userName", value)}
              value={formState.userName}
            />
            <Input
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
                id="password"
                label="Haslo"
                onValueChange={(value) => onUpdateField("password", value)}
                type="password"
                value={formState.password}
              />
              <Input
                id="confirmPassword"
                label="Potwierdz haslo"
                onValueChange={(value) => onUpdateField("confirmPassword", value)}
                type="password"
                value={formState.confirmPassword}
              />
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
                <Input
                  id="securityPassword"
                  label="Nowe haslo"
                  onValueChange={(value) => onUpdateField("password", value)}
                  type="password"
                  value={formState.password}
                />
                <Input
                  id="securityConfirmPassword"
                  label="Potwierdz haslo"
                  onValueChange={(value) => onUpdateField("confirmPassword", value)}
                  type="password"
                  value={formState.confirmPassword}
                />
              </div>

              <div className="actions-row">
                <Button onClick={onSetPassword} disabled={isChangingPassword}>
                  {isChangingPassword ? "Ustawianie..." : "Ustaw haslo"}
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
              Najpierw utworz uzytkownika, aby korzystac z akcji specjalnych.
            </div>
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
              <strong>
                {selectedUser?.lastLoginAt
                  ? new Date(selectedUser.lastLoginAt).toLocaleDateString()
                  : "-"}
              </strong>
            </div>
            <div className="summary-card">
              <span>Profil kupujacego</span>
              <strong>{selectedUser?.hasBuyerProfile ? "Tak" : "Nie"}</strong>
            </div>
          </div>

          <div className="form-grid-2">
            <Input
              label="Data utworzenia"
              readOnly
              value={selectedUser ? new Date(selectedUser.createDatetimeAt).toLocaleString() : "-"}
            />
            <Input
              label="Powiazany profil kupujacego"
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
        <Button onClick={onCreate} disabled={isSaving || isChangingPassword}>
          Nowy
        </Button>
        {formState.id !== null && !formState.isDeleted ? (
          <Button
            variant="danger"
            onClick={onDelete}
            disabled={isSaving || isChangingPassword}
          >
            Usun
          </Button>
        ) : null}
        {formState.id !== null && formState.isDeleted ? (
          <Button
            onClick={onRestore}
            disabled={isSaving || isChangingPassword}
          >
            Przywroc
          </Button>
        ) : null}
      </div>
    </div>
  );
}
