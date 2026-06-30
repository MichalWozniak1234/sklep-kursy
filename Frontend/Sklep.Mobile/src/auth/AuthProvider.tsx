import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { exchangeMobileLoginTicket, getCurrentUser, logout as revokeRefreshToken, refreshAuthTokens } from '@/auth/api';
import { createPkcePair, createState } from '@/auth/pkce';
import type { AuthSession } from '@/auth/types';
import { env } from '@/config/env';

const authSessionStorageKey = 'sklep-kursy-mobile.auth-session.v1';

type PendingLogin = {
  state: string;
  codeVerifier: string;
};

type AuthContextValue = {
  error: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isSigningIn: boolean;
  session: AuthSession | null;
  clearError: () => void;
  completeMobileLogin: (code: string, state: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<AuthSession | null>;
  signInWithWeb: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function getRedirectUri() {
  return Linking.createURL('auth/callback');
}

function buildMobileLoginUrl(state: string, codeChallenge: string, redirectUri: string) {
  const params = new URLSearchParams({
    mobile: '1',
    redirect_uri: redirectUri,
    state,
    code_challenge: codeChallenge,
  });

  return `${env.webUrl}/#login?${params.toString()}`;
}

function readCallbackParams(url: string) {
  const parsedUrl = new URL(url);
  return {
    code: parsedUrl.searchParams.get('code') ?? '',
    state: parsedUrl.searchParams.get('state') ?? '',
  };
}

function parseStoredSession(value: string | null) {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as AuthSession;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [pendingLogin, setPendingLogin] = useState<PendingLogin | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const persistSession = useCallback(async (nextSession: AuthSession | null) => {
    setSession(nextSession);

    try {
      if (nextSession) {
        await SecureStore.setItemAsync(authSessionStorageKey, JSON.stringify(nextSession));
      } else {
        await SecureStore.deleteItemAsync(authSessionStorageKey);
      }
    } catch {
      setError('Nie udalo sie zapisac sesji w bezpiecznym storage.');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function hydrateSession() {
      let storedSession: AuthSession | null = null;

      try {
        const storedValue = await SecureStore.getItemAsync(authSessionStorageKey);
        storedSession = parseStoredSession(storedValue);
      } catch {
        if (!cancelled) {
          setError('Nie udalo sie odczytac sesji z bezpiecznego storage.');
          setIsHydrated(true);
        }
        return;
      }

      if (!storedSession) {
        if (!cancelled) {
          setIsHydrated(true);
        }
        return;
      }

      try {
        const currentUser = await getCurrentUser(storedSession.token);
        if (!cancelled) {
          await persistSession({
            ...storedSession,
            user: currentUser,
          });
        }
      } catch {
        if (!storedSession.refreshToken) {
          if (!cancelled) {
            await persistSession(null);
          }
          return;
        }

        try {
          const refreshed = await refreshAuthTokens(storedSession.refreshToken);
          if (!cancelled) {
            await persistSession({
              token: refreshed.token,
              expiresAtUtc: refreshed.expiresAtUtc,
              refreshToken: refreshed.refreshToken,
              refreshExpiresAtUtc: refreshed.refreshExpiresAtUtc,
              refreshIdleExpiresAtUtc: refreshed.refreshIdleExpiresAtUtc,
              user: refreshed.user,
            });
          }
        } catch {
          if (!cancelled) {
            await persistSession(null);
          }
        }
      } finally {
        if (!cancelled) {
          setIsHydrated(true);
        }
      }
    }

    void hydrateSession();

    return () => {
      cancelled = true;
    };
  }, [persistSession]);

  const completeMobileLogin = useCallback(
    async (code: string, state: string) => {
      if (!pendingLogin) {
        setError('Brak rozpoczetego logowania mobilnego.');
        return;
      }

      if (!code || state !== pendingLogin.state) {
        setError('Nieprawidlowy callback logowania.');
        return;
      }

      const nextSession = await exchangeMobileLoginTicket({
        code,
        codeVerifier: pendingLogin.codeVerifier,
      });

      await persistSession(nextSession);
      setPendingLogin(null);
      setError(null);
    },
    [pendingLogin, persistSession],
  );

  const signInWithWeb = useCallback(async () => {
    setIsSigningIn(true);
    setError(null);

    try {
      const state = await createState();
      const { codeChallenge, codeVerifier } = await createPkcePair();
      const redirectUri = getRedirectUri();
      const nextPendingLogin = { state, codeVerifier };
      setPendingLogin(nextPendingLogin);

      const result = await WebBrowser.openAuthSessionAsync(
        buildMobileLoginUrl(state, codeChallenge, redirectUri),
        redirectUri,
      );

      if (result.type !== 'success') {
        setError('Logowanie przerwane.');
        return;
      }

      const callback = readCallbackParams(result.url);
      if (!callback.code || callback.state !== state) {
        setError('Nieprawidlowy callback logowania.');
        return;
      }

      const nextSession = await exchangeMobileLoginTicket({
        code: callback.code,
        codeVerifier,
      });

      await persistSession(nextSession);
      setPendingLogin(null);
    } catch {
      setError('Nie udalo sie zalogowac przez portal WWW.');
    } finally {
      setIsSigningIn(false);
    }
  }, [persistSession]);

  const logout = useCallback(async () => {
    setError(null);
    setPendingLogin(null);

    if (session?.refreshToken) {
      try {
        await revokeRefreshToken(session.refreshToken);
      } catch {
        // Ignore logout errors — local session is cleared anyway.
      }
    }

    await persistSession(null);
  }, [persistSession, session]);

  const refreshSession = useCallback(async () => {
    if (!session) {
      return null;
    }

    const currentUser = await getCurrentUser(session.token);
    const nextSession = {
      ...session,
      user: currentUser,
    };

    await persistSession(nextSession);
    return nextSession;
  }, [persistSession, session]);

  const value = useMemo<AuthContextValue>(
    () => ({
      error,
      isAuthenticated: Boolean(session),
      isHydrated,
      isSigningIn,
      session,
      clearError: () => setError(null),
      completeMobileLogin,
      logout,
      refreshSession,
      signInWithWeb,
    }),
    [completeMobileLogin, error, isHydrated, isSigningIn, logout, refreshSession, session, signInWithWeb],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
