import { authApi } from "@/features/auth/api/authApi";
import type { AuthSession } from "@/features/auth/types/auth";
import { saveAuthSession } from "@/features/auth/utils/authStorage";

export async function refreshAuthSession(currentSession: AuthSession): Promise<AuthSession> {
  const currentUser = await authApi.getCurrentUser();
  const nextSession = {
    ...currentSession,
    user: currentUser,
  };

  saveAuthSession(nextSession);
  return nextSession;
}
