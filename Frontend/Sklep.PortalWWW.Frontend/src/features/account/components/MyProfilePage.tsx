import { useState } from "react";
import { isAxiosError } from "axios";
import { authApi } from "@/features/auth/api/authApi";
import type { CurrentUser } from "@/features/auth/types/auth";
import { getPortalZoneBrand } from "@/features/auth/utils/portalZone";

type ProfileTab = "details" | "password";

interface MyProfilePageProps {
  user: CurrentUser;
}

interface PasswordFieldErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmNewPassword?: string;
}

function getApiMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const message = error.response?.data;
    if (typeof message === "object" && message !== null && "message" in message) {
      const text = (message as { message?: unknown }).message;
      if (typeof text === "string" && text.trim()) {
        return text;
      }
    }
  }

  return fallback;
}

function formatRoles(roles: string[]): string {
  const labels: Record<string, string> = {
    Admin: "Administrator",
    Employee: "Pracownik",
    BackofficeOperator: "Operator kokpitu",
    Student: "Student",
    Customer: "Klient",
  };

  return roles.map((role) => labels[role] ?? role).join(", ");
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="my-profile-info-row">
      <span className="my-profile-info-label">{label}</span>
      <strong className="my-profile-info-value">{value}</strong>
    </div>
  );
}

export default function MyProfilePage({ user }: MyProfilePageProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("details");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<PasswordFieldErrors>({});
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const zoneBrand = getPortalZoneBrand(user.roles, user.portalZone);
  const zoneLabel = `${zoneBrand.line1} ${zoneBrand.line2}`;

  const validatePasswordForm = (): PasswordFieldErrors => {
    const nextErrors: PasswordFieldErrors = {};

    if (!currentPassword) {
      nextErrors.currentPassword = "Podaj obecne hasło.";
    }

    if (!newPassword) {
      nextErrors.newPassword = "Podaj nowe hasło.";
    } else if (newPassword.length < 8) {
      nextErrors.newPassword = "Hasło musi mieć co najmniej 8 znaków.";
    } else if (!/\d/.test(newPassword)) {
      nextErrors.newPassword = "Hasło musi zawierać co najmniej jedną cyfrę.";
    }

    if (!confirmNewPassword) {
      nextErrors.confirmNewPassword = "Powtórz nowe hasło.";
    } else if (newPassword && confirmNewPassword !== newPassword) {
      nextErrors.confirmNewPassword = "Hasła nie są takie same.";
    }

    return nextErrors;
  };

  const handlePasswordSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage("");
    setFormError("");

    const nextFieldErrors = validatePasswordForm();
    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await authApi.changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setSuccessMessage("Hasło zostało zmienione.");
    } catch (error) {
      setFormError(getApiMessage(error, "Nie udało się zmienić hasła. Spróbuj ponownie."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-layout my-profile-page">
      <header className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Mój profil</h1>
          <p className="my-profile-lead">
            Zarządzaj danymi konta i hasłem logowania do portalu.
          </p>
        </div>
      </header>

      <div className="my-profile-tabs" role="tablist" aria-label="Sekcje profilu">
        <button
          aria-selected={activeTab === "details"}
          className={`my-profile-tab${activeTab === "details" ? " is-active" : ""}`}
          onClick={() => setActiveTab("details")}
          role="tab"
          type="button"
        >
          Moje dane
        </button>
        <button
          aria-selected={activeTab === "password"}
          className={`my-profile-tab${activeTab === "password" ? " is-active" : ""}`}
          onClick={() => setActiveTab("password")}
          role="tab"
          type="button"
        >
          Zmień hasło
        </button>
      </div>

      {activeTab === "details" ? (
        <section className="my-profile-panel" role="tabpanel">
          <div className="my-profile-card">
            <h2 className="my-profile-section-title">Dane konta</h2>
            <div className="my-profile-info-grid">
              <InfoRow label="Imię i nazwisko / nazwa" value={user.displayName || "—"} />
              <InfoRow label="E-mail" value={user.email || "—"} />
              <InfoRow label="Login" value={user.userName || "—"} />
              <InfoRow label="Strefa portalu" value={zoneLabel} />
              <InfoRow label="Role" value={formatRoles(user.roles)} />
              <InfoRow
                label="Status konta"
                value={user.isActive ? "Aktywne" : "Nieaktywne"}
              />
              <InfoRow
                label="E-mail potwierdzony"
                value={user.isEmailConfirmed ? "Tak" : "Nie"}
              />
              {user.institutionalEmail ? (
                <InfoRow
                  label={
                    user.hasStudentProfile
                      ? "Mail studencki"
                      : user.hasWorkerProfile
                        ? "Mail uczelniany"
                        : "Mail instytucjonalny"
                  }
                  value={user.institutionalEmail}
                />
              ) : null}
            </div>
          </div>

          {(user.hasBuyerProfile || user.hasStudentProfile) && (
            <div className="my-profile-links">
              {user.hasBuyerProfile ? (
                <a className="my-profile-link-card" href="#buyer-profile">
                  <i className="bi bi-person-lines-fill" aria-hidden="true" />
                  <span>
                    <strong>Profil kupującego</strong>
                    <small>Dane do zamówień i faktur</small>
                  </span>
                </a>
              ) : null}
              {user.hasStudentProfile ? (
                <a className="my-profile-link-card" href="#student-profile">
                  <i className="bi bi-mortarboard" aria-hidden="true" />
                  <span>
                    <strong>Profil studencki</strong>
                    <small>Dane konta studenckiego i dostępu</small>
                  </span>
                </a>
              ) : null}
            </div>
          )}
        </section>
      ) : (
        <section className="my-profile-panel" role="tabpanel">
          <form className="my-profile-card my-profile-password-form" onSubmit={handlePasswordSubmit} noValidate>
            <h2 className="my-profile-section-title">Zmiana hasła</h2>
            <p className="my-profile-form-hint">
              Nowe hasło musi mieć co najmniej 8 znaków i zawierać przynajmniej jedną cyfrę.
            </p>

            <label className="my-profile-field" htmlFor="current-password">
              <span className="my-profile-field-label">Obecne hasło</span>
              <input
                autoComplete="current-password"
                className="my-profile-input"
                id="current-password"
                onChange={(event) => {
                  setCurrentPassword(event.target.value);
                  setFieldErrors((current) => ({ ...current, currentPassword: undefined }));
                }}
                type="password"
                value={currentPassword}
              />
              {fieldErrors.currentPassword ? (
                <span className="my-profile-field-error">{fieldErrors.currentPassword}</span>
              ) : null}
            </label>

            <label className="my-profile-field" htmlFor="new-password">
              <span className="my-profile-field-label">Nowe hasło</span>
              <input
                autoComplete="new-password"
                className="my-profile-input"
                id="new-password"
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  setFieldErrors((current) => ({ ...current, newPassword: undefined }));
                }}
                type="password"
                value={newPassword}
              />
              {fieldErrors.newPassword ? (
                <span className="my-profile-field-error">{fieldErrors.newPassword}</span>
              ) : null}
            </label>

            <label className="my-profile-field" htmlFor="confirm-new-password">
              <span className="my-profile-field-label">Powtórz nowe hasło</span>
              <input
                autoComplete="new-password"
                className="my-profile-input"
                id="confirm-new-password"
                onChange={(event) => {
                  setConfirmNewPassword(event.target.value);
                  setFieldErrors((current) => ({ ...current, confirmNewPassword: undefined }));
                }}
                type="password"
                value={confirmNewPassword}
              />
              {fieldErrors.confirmNewPassword ? (
                <span className="my-profile-field-error">{fieldErrors.confirmNewPassword}</span>
              ) : null}
            </label>

            {formError ? <p className="my-profile-form-error">{formError}</p> : null}
            {successMessage ? <p className="my-profile-form-success">{successMessage}</p> : null}

            <div className="my-profile-actions">
              <button className="btn btn-primary" disabled={isSubmitting} type="submit">
                {isSubmitting ? "Zapisywanie..." : "Zmień hasło"}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
