import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import AuthLayout from "@/features/auth/components/AuthLayout";

interface LoginPageProps {
  errorMessage?: string;
  isSubmitting: boolean;
  onSubmit: (login: string, password: string) => Promise<void>;
}

export default function LoginPage({
  errorMessage = "",
  isSubmitting,
  onSubmit,
}: LoginPageProps) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ login?: string; password?: string }>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextFieldErrors = {
      login: login.trim() ? undefined : "Podaj adres e-mail.",
      password: password ? undefined : "Podaj haslo.",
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
      <div className="auth-card auth-card-login">
        <form className="auth-form" onSubmit={handleSubmit}>
          <Input
            autoComplete="email"
            containerClassName="auth-field"
            error={fieldErrors.login}
            id="login"
            label="Adres e-mail"
            type="email"
            onValueChange={(value) => {
              setLogin(value);
              setFieldErrors((currentErrors) => ({
                ...currentErrors,
                login: value.trim() ? undefined : currentErrors.login,
              }));
            }}
            placeholder=""
            value={login}
          />

          <Input
            autoComplete="current-password"
            containerClassName="auth-field"
            error={fieldErrors.password}
            id="password"
            label="Haslo"
            onValueChange={(value) => {
              setPassword(value);
              setFieldErrors((currentErrors) => ({
                ...currentErrors,
                password: value ? undefined : currentErrors.password,
              }));
            }}
            type="password"
            value={password}
          />

          {errorMessage ? <p className="auth-message auth-message-error">{errorMessage}</p> : null}

          <Button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Logowanie..." : "ZALOGUJ"}
          </Button>

          <Button className="auth-submit auth-submit-secondary" type="button">
            PRZYPOMNIJ HASLO
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
