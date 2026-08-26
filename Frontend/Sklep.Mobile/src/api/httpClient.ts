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
  if (typeof payload === 'string') {
    return payload;
  }

  if (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    typeof payload.message === 'string'
  ) {
    return payload.message;
  }

  return `API request failed with status ${status}`;
}

export async function apiRequest<TResponse>(path: string, options: RequestOptions = {}) {
  const headers = new Headers(options.headers);
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  if (options.body !== undefined && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }

  const response = await fetch(`${env.apiUrl}${path}`, {
    ...options,
    headers,
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body),
  });

  const payload = await readResponse(response);

  if (response.status === 401 && !options._retried && !path.startsWith('/auth/')) {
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
        // Keep the local session. Explicit logout is the only way to sign out.
      }
    }
  }

  if (!response.ok) {
    throw new ApiError(resolveMessage(payload, response.status), response.status);
  }

  return payload as TResponse;
}
