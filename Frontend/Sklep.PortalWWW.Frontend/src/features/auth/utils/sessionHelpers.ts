import { authApi } from "@/features/auth/api/authApi";
import type { AuthSession } from "@/features/auth/types/auth";
import { createAuthSession, isRefreshTokenUsable } from "@/features/auth/utils/authSession";
import { saveAuthSession } from "@/features/auth/utils/authStorage";
import { setAccessToken } from "@/api/axios";

export async function refreshAuthUser(currentSession: AuthSession): Promise<AuthSession> {
  const currentUser = await authApi.getCurrentUser();
  const nextSession = {
    ...currentSession,
    user: currentUser,
  };

  saveAuthSession(nextSession);
  return nextSession;
}

export async function refreshAuthSession(currentSession: AuthSession): Promise<AuthSession> {
  if (!isRefreshTokenUsable(currentSession)) {
    throw new Error("Refresh token wygasł.");
  }

  const response = await authApi.refresh({ refreshToken: currentSession.refreshToken });
  const nextSession = createAuthSession(response);

  saveAuthSession(nextSession);
  setAccessToken(nextSession.token);
  return nextSession;
}

export async function hydrateAuthSession(storedSession: AuthSession): Promise<AuthSession> {
  try {
    const currentUser = await authApi.getCurrentUser();
    const nextSession = {
      ...storedSession,
      user: currentUser,
    };

    saveAuthSession(nextSession);
    return nextSession;
  } catch {
    return refreshAuthSession(storedSession);
  }
}
