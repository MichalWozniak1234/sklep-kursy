import { apiRequest } from '@/api';
import type { AuthSession, CurrentUser, MobileLoginExchangeRequest } from '@/auth/types';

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
