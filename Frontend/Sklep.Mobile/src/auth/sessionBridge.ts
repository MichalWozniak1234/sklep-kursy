import type { AuthResponse } from '@/auth/types';

type SessionBridge = {
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  applyRefreshedSession: (session: AuthResponse) => Promise<void>;
  /** Clears local session after access+refresh both fail (stale token / DB wipe). */
  clearSession: () => Promise<void>;
};

let bridge: SessionBridge | null = null;

export function registerAuthSessionBridge(next: SessionBridge | null) {
  bridge = next;
}

export function getAuthSessionBridge() {
  return bridge;
}
