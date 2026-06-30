import type { AuthResponse, AuthSession } from "@/features/auth/types/auth";

export function createAuthSession(response: AuthResponse): AuthSession {
  return {
    token: response.token,
    expiresAtUtc: response.expiresAtUtc,
    refreshToken: response.refreshToken,
    refreshExpiresAtUtc: response.refreshExpiresAtUtc,
    refreshIdleExpiresAtUtc: response.refreshIdleExpiresAtUtc,
    user: response.user,
  };
}

export function isRefreshTokenUsable(session: AuthSession, now = Date.now()): boolean {
  if (!session.refreshToken.trim()) {
    return false;
  }

  const absoluteExpiry = Date.parse(session.refreshExpiresAtUtc);
  const idleExpiry = Date.parse(session.refreshIdleExpiresAtUtc);

  if (Number.isNaN(absoluteExpiry) || Number.isNaN(idleExpiry)) {
    return false;
  }

  return absoluteExpiry > now && idleExpiry > now;
}
