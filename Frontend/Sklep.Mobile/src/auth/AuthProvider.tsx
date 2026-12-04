import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { exchangeMobileLoginTicket, getCurrentUser, logout as revokeRefreshToken, refreshAuthTokens } from '@/auth/api';
import { createPkcePair, createState } from '@/auth/pkce';
import { registerAuthSessionBridge } from '@/auth/sessionBridge';
import type { AuthResponse, AuthSession } from '@/auth/types';
import { env } from '@/config/env';
import { ApiError } from '@/api';

WebBrowser.maybeCompleteAuthSession();

const authSessionStorageKey = 'sklep-kursy-mobile.auth-session.v1';
const refreshLeadMs = 5 * 60 * 1000;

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
  // Expo Go uses exp://…/--/auth/callback; production builds use the app scheme.
  // EXPO_PUBLIC_AUTH_REDIRECT_URI documents the production scheme but is not used here.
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

function toAuthSession(response: AuthResponse): AuthSession {
  return {
    token: response.token,
    expiresAtUtc: response.expiresAtUtc,
    refreshToken: response.refreshToken,
    refreshExpiresAtUtc: response.refreshExpiresAtUtc,
    refreshIdleExpiresAtUtc: response.refreshIdleExpiresAtUtc,
    user: response.user,
  };
}

function shouldRefreshAccessToken(session: AuthSession | null) {
  if (!session?.expiresAtUtc) {
    return Boolean(session?.refreshToken);
  }

  const expiresAt = Date.parse(session.expiresAtUtc);
  if (Number.isNaN(expiresAt)) {
    return Boolean(session.refreshToken);
  }

  return expiresAt - Date.now() <= refreshLeadMs;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [pendingLogin, setPendingLogin] = useState<PendingLogin | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionRef = useRef<AuthSession | null>(null);

  const persistSession = useCallback(async (nextSession: AuthSession | null) => {
    sessionRef.current = nextSession;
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

  const refreshTokensQuietly = useCallback(async (current: AuthSession) => {
    if (!current.refreshToken) {
      return current;
    }

    const refreshed = await refreshAuthTokens(current.refreshToken);
    const nextSession = toAuthSession(refreshed);
    await persistSession(nextSession);
    return nextSession;
  }, [persistSession]);

  useEffect(() => {
    registerAuthSessionBridge({
      getAccessToken: () => sessionRef.current?.token ?? null,
      getRefreshToken: () => sessionRef.current?.refreshToken ?? null,
      applyRefreshedSession: async (refreshed) => {
        await persistSession(toAuthSession(refreshed));
      },
      clearSession: async () => {
        sessionRef.current = null;
        setSession(null);
        setError('Sesja wygasła. Zaloguj się ponownie.');
        try {
          await SecureStore.deleteItemAsync(authSessionStorageKey);
        } catch {
          // Ignore storage failures — in-memory session is already cleared.
        }
      },
    });

    return () => registerAuthSessionBridge(null);
  }, [persistSession]);

  useEffect(() => {
    let cancelled = false;

    async function hydrateSession() {
      let storedSession: AuthSession | null = null;

      try {
        const storedValue = await SecureStore.getItemAsync(authSessionStorageKey);
        storedSession = parseStoredSession(storedValue);
      } catch {
        if (!cancelled) {
          setError('Nie udało się odczytać sesji z bezpiecznego storage.');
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

      // Show stored session immediately while we validate it against the API.
      if (!cancelled) {
        sessionRef.current = storedSession;
        setSession(storedSession);
      }

      try {
        const currentUser = await getCurrentUser(storedSession.token);
        if (!cancelled) {
          await persistSession({
            ...storedSession,
            user: currentUser,
          });
        }
      } catch (err) {
        const status = err instanceof ApiError ? err.status : 0;

        if (!storedSession.refreshToken) {
          if (!cancelled && status === 401) {
            await persistSession(null);
            setError('Sesja wygasła. Zaloguj się ponownie.');
          }
          if (!cancelled) {
            setIsHydrated(true);
          }
          return;
        }

        try {
          await refreshTokensQuietly(storedSession);
        } catch {
          // Access + refresh both failed (common after Docker/DB restart).
          if (!cancelled) {
            await persistSession(null);
            setError('Sesja wygasła. Zaloguj się ponownie.');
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
  }, [persistSession, refreshTokensQuietly]);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;

    async function refreshIfNeeded() {
      const current = sessionRef.current;
      if (!current?.refreshToken || !shouldRefreshAccessToken(current)) {
        return;
      }

      try {
        await refreshTokensQuietly(current);
      } catch {
        // Keep the local session.
      }
    }

    function handleAppState(nextState: AppStateStatus) {
      if (nextState === 'active') {
        void refreshIfNeeded();
      }
    }

    void refreshIfNeeded();
    intervalId = setInterval(() => {
      void refreshIfNeeded();
    }, 10 * 60 * 1000);

    const subscription = AppState.addEventListener('change', handleAppState);

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
      subscription.remove();
    };
  }, [refreshTokensQuietly]);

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
    const current = sessionRef.current;
    if (!current) {
      return null;
    }

    try {
      const currentUser = await getCurrentUser(current.token);
      const nextSession = {
        ...current,
        user: currentUser,
      };
      await persistSession(nextSession);
      return nextSession;
    } catch {
      try {
        return await refreshTokensQuietly(current);
      } catch {
        await persistSession(null);
        setError('Sesja wygasła. Zaloguj się ponownie.');
        return null;
      }
    }
  }, [persistSession, refreshTokensQuietly]);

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
