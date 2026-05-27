import { useState } from "react";
import AuthLayout from "@/features/auth/components/AuthLayout";

interface LoginPageProps {
  errorMessage?: string;
  isSubmitting: boolean;
  registerHref?: string;
  onSubmit: (login: string, password: string) => Promise<void>;
}

interface LoginFieldErrors {
  login?: string;
  password?: string;
}

export default function LoginPage({
  errorMessage = "",
  isSubmitting,
  registerHref = "#register",
  onSubmit,
}: LoginPageProps) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextFieldErrors: LoginFieldErrors = {
      login: login.trim() ? undefined : "Podaj adres e-mail.",
      password: password ? undefined : "Podaj hasło.",
    };

    if (nextFieldErrors.login || nextFieldErrors.password) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setFieldErrors({});
    await onSubmit(login.trim(), password);
  };

  return (
    <AuthLayout>
      <form className="portal-auth-form" onSubmit={handleSubmit} noValidate>
        <label className="portal-auth-field" htmlFor="login">
          <span>Adres e-mail</span>
          <input
            autoComplete="email"
            id="login"
            type="email"
            onChange={(event) => {
              setLogin(event.target.value);
              setFieldErrors((currentErrors) => ({
                ...currentErrors,
                login: event.target.value.trim() ? undefined : currentErrors.login,
              }));
            }}
            value={login}
          />
          {fieldErrors.login ? <span className="portal-auth-field-error">{fieldErrors.login}</span> : null}
        </label>

        <label className="portal-auth-field" htmlFor="password">
          <span>Hasło</span>
          <input
            autoComplete="current-password"
            id="password"
            onChange={(event) => {
              setPassword(event.target.value);
              setFieldErrors((currentErrors) => ({
                ...currentErrors,
                password: event.target.value ? undefined : currentErrors.password,
              }));
            }}
            type="password"
            value={password}
          />
          {fieldErrors.password ? (
            <span className="portal-auth-field-error">{fieldErrors.password}</span>
          ) : null}
        </label>

        {errorMessage ? <p className="portal-auth-message-error">{errorMessage}</p> : null}

        <button className="portal-auth-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? "LOGOWANIE..." : "ZALOGUJ"}
        </button>

        <button className="portal-auth-submit portal-auth-submit-secondary" type="button">
          PRZYPOMNIJ HASŁO
        </button>

        <p className="portal-auth-footer">
          Nie masz konta? <a href={registerHref}>Zarejestruj się</a>
        </p>
      </form>
    </AuthLayout>
  );
}
