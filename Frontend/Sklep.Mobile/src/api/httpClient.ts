import { getAuthSessionBridge } from '@/auth/sessionBridge';
import { env } from '@/config/env';

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  token?: string | null;
  _retried?: boolean;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

async function readResponse(response: Response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function resolveMessage(payload: unknown, status: number) {
  if (typeof payload === 'string' && payload.trim()) {
    return payload;
  }

  if (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    typeof payload.message === 'string' &&
    payload.message.trim()
  ) {
    return payload.message;
  }

  if (status === 401) {
    return 'Sesja wygasła. Zaloguj się ponownie.';
  }

  return `API request failed with status ${status}`;
}

function shouldAttemptTokenRefresh(path: string) {
  return ![
    '/auth/login',
    '/auth/register',
    '/auth/refresh',
    '/auth/logout',
    '/auth/mobile-login-exchange',
  ].some((endpoint) => path === endpoint || path.startsWith(`${endpoint}?`));
}

async function clearSessionAfterAuthFailure() {
  const bridge = getAuthSessionBridge();
  if (!bridge) {
    return;
  }

  try {
    await bridge.clearSession();
  } catch {
    // Local clear is best-effort.
  }
}

export async function apiRequest<TResponse>(path: string, options: RequestOptions = {}) {
  const { token, _retried, body, headers: inputHeaders, ...fetchInit } = options;
  const headers = new Headers(inputHeaders);
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  if (body !== undefined && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${env.apiUrl}${path}`, {
    ...fetchInit,
    headers,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
  });

  const payload = await readResponse(response);

  if (response.status === 401 && !_retried && shouldAttemptTokenRefresh(path)) {
    const bridge = getAuthSessionBridge();
    const refreshToken = bridge?.getRefreshToken();

    if (bridge && refreshToken) {
      try {
        const { refreshAuthTokens } = await import('@/auth/api');
        const refreshed = await refreshAuthTokens(refreshToken);
        await bridge.applyRefreshedSession(refreshed);
        return apiRequest<TResponse>(path, {
          ...options,
          token: refreshed.token,
          _retried: true,
        });
      } catch {
        await clearSessionAfterAuthFailure();
        throw new ApiError('Sesja wygasła. Zaloguj się ponownie.', 401);
      }
    }

    await clearSessionAfterAuthFailure();
  }

  if (!response.ok) {
    throw new ApiError(resolveMessage(payload, response.status), response.status);
  }

  return payload as TResponse;
}
