import Button from "@/components/ui/Button";
import type { CurrentUser } from "@/features/auth/types/auth";
import AuthLayout from "@/features/auth/components/AuthLayout";

interface AccessDeniedPageProps {
  currentUser: CurrentUser;
  onLogout: () => void;
}

export default function AccessDeniedPage({
  currentUser,
  onLogout,
}: AccessDeniedPageProps) {
  return (
    <AuthLayout title="Brak dostepu">
      <div className="auth-card auth-card-compact">
        <div className="auth-card-copy auth-card-copy-tight">
          <p>
            Konto <strong>{currentUser.userName}</strong> nie ma uprawnien do panelu.
          </p>
        </div>

        <div className="auth-summary">
          <strong>
            {currentUser.roles.length > 0 ? currentUser.roles.join(", ") : "Brak rol"}
          </strong>
        </div>

        <Button className="auth-submit" onClick={onLogout}>
          Wyloguj
        </Button>
      </div>
    </AuthLayout>
  );
}
