import type { CurrentUser, UserRole } from '@/auth/types';

export type PortalViewKind = 'student' | 'buyer' | 'staff' | 'unsupported';

export function hasRole(user: CurrentUser, role: UserRole) {
  return user.roles.includes(role);
}

export function hasPortalZone(user: CurrentUser, zone: string) {
  return user.portalZone === zone;
}

export function canManageBuyerProfile(user: CurrentUser) {
  return hasPortalZone(user, 'Customer') || hasRole(user, 'Customer');
}

export function requiresBuyerProfile(user: CurrentUser) {
  return canManageBuyerProfile(user) && !user.hasBuyerProfile;
}

export function hasCompleteBuyerContext(user: CurrentUser) {
  return user.hasStudentProfile || user.hasBuyerProfile;
}

export function canCheckoutWithNativeCart(user: CurrentUser) {
  return hasCompleteBuyerContext(user);
}

export function isPortalStudentAccount(user: CurrentUser) {
  return (
    hasPortalZone(user, 'Student') ||
    hasRole(user, 'Student') ||
    (user.hasStudentProfile && !user.hasLinkedPortalStudentAccount)
  );
}

export function canViewEnrolledCourses(user: CurrentUser) {
  return isPortalStudentAccount(user);
}

export function isStaffUser(user: CurrentUser) {
  return (
    hasPortalZone(user, 'Admin') ||
    hasPortalZone(user, 'Employee') ||
    hasRole(user, 'Admin') ||
    hasRole(user, 'Employee')
  );
}

export function getPortalViewKind(user: CurrentUser): PortalViewKind {
  if (canViewEnrolledCourses(user)) {
    return 'student';
  }

  if (canManageBuyerProfile(user)) {
    return 'buyer';
  }

  if (isStaffUser(user)) {
    return 'staff';
  }

  return 'unsupported';
}

export function getPortalViewLabel(user: CurrentUser) {
  const viewKind = getPortalViewKind(user);

  if (viewKind === 'student') {
    return 'Widok studenta';
  }

  if (viewKind === 'buyer') {
    return 'Widok kupujacego';
  }

  if (viewKind === 'staff') {
    return 'Konto administracyjne';
  }

  return 'Rola bez widoku mobilnego';
}

export function getStudentAccessDescription(user: CurrentUser) {
  if (canViewEnrolledCourses(user)) {
    return 'Konto ma role Student, wiec moze korzystac z widoku kursow przypisanych po zakupie albo przypisaniu.';
  }

  if (canManageBuyerProfile(user)) {
    if (user.hasLinkedPortalStudentAccount || user.hasStudentProfile) {
      return 'To jest widok kupujacego. Kursy przypisane do konta studenta beda dostepne po zalogowaniu kontem studenckim.';
    }

    return 'To jest konto kupujacego przed dostepem studenta. Po zakupie albo przypisaniu kursu dostep pojawi sie na koncie studenckim.';
  }

  if (isStaffUser(user)) {
    return 'To konto sluzy do obslugi administracyjnej w webie. Mobilka pokazuje widoki portalu kupujacego i studenta.';
  }

  return 'API nie zwrocilo roli Student ani Customer, wiec aplikacja nie wlacza widoku kursow studenta.';
}
