import { apiRequest } from '@/api';
import type { AuthResponse, AuthSession, CurrentUser, MobileLoginExchangeRequest } from '@/auth/types';

export function exchangeMobileLoginTicket(request: MobileLoginExchangeRequest) {
  return apiRequest<AuthSession>('/auth/mobile-login-exchange', {
    method: 'POST',
    body: request,
  });
}

export function getCurrentUser(token: string) {
  return apiRequest<CurrentUser>('/auth/me', {
    token,
  });
}

export function refreshAuthTokens(refreshToken: string) {
  return apiRequest<AuthResponse>('/auth/refresh', {
    method: 'POST',
    body: { refreshToken },
  });
}

export function logout(refreshToken: string) {
  return apiRequest<void>('/auth/logout', {
    method: 'POST',
    body: { refreshToken },
  });
}
