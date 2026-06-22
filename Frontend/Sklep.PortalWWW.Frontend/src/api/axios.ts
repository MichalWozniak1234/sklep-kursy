import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { authApi } from "@/features/auth/api/authApi";
import type { AuthSession } from "@/features/auth/types/auth";
import { createAuthSession } from "@/features/auth/utils/authSession";
import { clearAuthSession, loadStoredAuthSession, saveAuthSession } from "@/features/auth/utils/authStorage";

const baseURL = import.meta.env.VITE_API_URL ?? "https://localhost:7184/api";
let accessToken: string | null = null;
let refreshPromise: Promise<AuthSession | null> | null = null;
let sessionUpdater: ((session: AuthSession | null) => void) | null = null;

const AUTH_ENDPOINTS_WITHOUT_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh"];

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function registerSessionUpdater(updater: ((session: AuthSession | null) => void) | null) {
  sessionUpdater = updater;
}

function notifySessionChange(session: AuthSession | null) {
  sessionUpdater?.(session);
}

function shouldAttemptRefresh(url?: string): boolean {
  if (!url) {
    return false;
  }

  return !AUTH_ENDPOINTS_WITHOUT_REFRESH.some((endpoint) => url.includes(endpoint));
}

async function refreshStoredSession(): Promise<AuthSession | null> {
  const storedSession = loadStoredAuthSession();
  if (!storedSession?.refreshToken) {
    return null;
  }

  try {
    const response = await authApi.refresh({ refreshToken: storedSession.refreshToken });
    const nextSession = createAuthSession(response);
    saveAuthSession(nextSession);
    setAccessToken(nextSession.token);
    notifySessionChange(nextSession);
    return nextSession;
  } catch {
    clearAuthSession();
    setAccessToken(null);
    notifySessionChange(null);
    return null;
  }
}

function getRefreshPromise(): Promise<AuthSession | null> {
  if (!refreshPromise) {
    refreshPromise = refreshStoredSession().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export const apiClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  } else if (config.headers.Authorization) {
    delete config.headers.Authorization;
  }

  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      !shouldAttemptRefresh(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const nextSession = await getRefreshPromise();

    if (!nextSession) {
      return Promise.reject(error);
    }

    originalRequest.headers.Authorization = `Bearer ${nextSession.token}`;
    return apiClient(originalRequest);
  }
);
