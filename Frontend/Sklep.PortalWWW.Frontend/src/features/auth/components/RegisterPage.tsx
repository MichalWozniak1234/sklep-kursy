import { useState } from "react";
import AuthLayout from "@/features/auth/components/AuthLayout";

interface RegisterPageProps {
  errorMessage?: string;
  isSubmitting: boolean;
  loginHref?: string;
  onSubmit: (email: string, password: string, confirmPassword: string) => Promise<void>;
}

interface RegisterFieldErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterPage({
  errorMessage = "",
  isSubmitting,
  loginHref = "#login",
  onSubmit,
}: RegisterPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const nextFieldErrors: RegisterFieldErrors = {
      email: trimmedEmail ? undefined : "Podaj adres e-mail.",
      password: password ? undefined : "Podaj hasło.",
      confirmPassword: confirmPassword ? undefined : "Powtórz hasło.",
    };

    if (password && password.length < 8) {
      nextFieldErrors.password = "Hasło musi mieć co najmniej 8 znaków.";
    }

    if (password && confirmPassword && password !== confirmPassword) {
      nextFieldErrors.confirmPassword = "Hasła nie są takie same.";
    }

    if (nextFieldErrors.email || nextFieldErrors.password || nextFieldErrors.confirmPassword) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setFieldErrors({});
    await onSubmit(trimmedEmail, password, confirmPassword);
  };

  return (
    <AuthLayout>
      <form className="portal-auth-form" onSubmit={handleSubmit} noValidate>
        <label className="portal-auth-field" htmlFor="register-email">
          <span>Adres e-mail</span>
          <input
            autoComplete="email"
            id="register-email"
            onChange={(event) => {
              setEmail(event.target.value);
              setFieldErrors((currentErrors) => ({
                ...currentErrors,
                email: event.target.value.trim() ? undefined : currentErrors.email,
              }));
            }}
            type="email"
            value={email}
          />
          {fieldErrors.email ? <span className="portal-auth-field-error">{fieldErrors.email}</span> : null}
        </label>

        <label className="portal-auth-field" htmlFor="register-password">
          <span>Hasło</span>
          <input
            autoComplete="new-password"
            id="register-password"
            onChange={(event) => {
              setPassword(event.target.value);
              setFieldErrors((currentErrors) => ({
                ...currentErrors,
                password: event.target.value ? undefined : currentErrors.password,
                confirmPassword:
                  confirmPassword && event.target.value === confirmPassword
                    ? undefined
                    : currentErrors.confirmPassword,
              }));
            }}
            type="password"
            value={password}
          />
          {fieldErrors.password ? (
            <span className="portal-auth-field-error">{fieldErrors.password}</span>
          ) : null}
        </label>

        <label className="portal-auth-field" htmlFor="register-confirm-password">
          <span>Powtórz hasło</span>
          <input
            autoComplete="new-password"
            id="register-confirm-password"
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              setFieldErrors((currentErrors) => ({
                ...currentErrors,
                confirmPassword:
                  password && event.target.value === password
                    ? undefined
                    : currentErrors.confirmPassword,
              }));
            }}
            type="password"
            value={confirmPassword}
          />
          {fieldErrors.confirmPassword ? (
            <span className="portal-auth-field-error">{fieldErrors.confirmPassword}</span>
          ) : null}
        </label>

        {errorMessage ? <p className="portal-auth-message-error">{errorMessage}</p> : null}

        <button className="portal-auth-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? "TWORZENIE KONTA..." : "ZAREJESTRUJ"}
        </button>

        <p className="portal-auth-footer">
          Masz już konto? <a href={loginHref}>Zaloguj się</a>
        </p>
      </form>
    </AuthLayout>
  );
}
