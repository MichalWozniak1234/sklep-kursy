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

/** Matches PortalWWW + RequirePortalZone(Employee): zone or Employee role, not lecturer profile alone. */
export function canViewEmployeeCourses(user: CurrentUser) {
  return hasPortalZone(user, 'Employee') || hasRole(user, 'Employee');
}

export function canViewLecturerCourses(user: CurrentUser) {
  return canViewEmployeeCourses(user);
}

export function canViewPersonalSchedule(user: CurrentUser) {
  return canViewEnrolledCourses(user) || canViewEmployeeCourses(user);
}

/** True only when API Student zone will accept the call (exact portalZone). */
export function canCallStudentApis(user: CurrentUser) {
  return hasPortalZone(user, 'Student');
}

/** True only when API Employee zone will accept the call (exact portalZone). */
export function canCallLecturerApis(user: CurrentUser) {
  return hasPortalZone(user, 'Employee');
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
    return 'Widok kupującego';
  }

  if (viewKind === 'staff') {
    return 'Konto administracyjne';
  }

  return 'Rola bez widoku mobilnego';
}

export function getPortalZoneLabel(user: CurrentUser) {
  const labels: Record<string, string> = {
    Admin: 'Strefa administratora',
    Employee: 'Strefa pracownika',
    Student: 'Strefa studenta',
    Customer: 'Strefa klienta',
  };
  if (user.portalZone && labels[user.portalZone]) {
    return labels[user.portalZone];
  }
  if (hasRole(user, 'Admin')) {
    return labels.Admin;
  }
  if (hasRole(user, 'Employee')) {
    return labels.Employee;
  }
  if (hasRole(user, 'Student')) {
    return labels.Student;
  }
  if (hasRole(user, 'Customer')) {
    return labels.Customer;
  }
  return 'Kursy otwarte';
}

export function formatRoleLabels(roles: string[]) {
  const labels: Record<string, string> = {
    Admin: 'Administrator',
    Employee: 'Pracownik',
    BackofficeOperator: 'Operator kokpitu',
    Student: 'Student',
    Customer: 'Klient',
  };
  if (roles.length === 0) {
    return 'brak';
  }
  return roles.map((role) => labels[role] ?? role).join(', ');
}

export function getInstitutionalEmailLabel(user: CurrentUser) {
  if (user.hasStudentProfile) {
    return 'Mail studencki';
  }
  if (user.hasWorkerProfile) {
    return 'Mail uczelniany';
  }
  return 'Mail instytucjonalny';
}

export function getStudentAccessDescription(user: CurrentUser) {
  if (canViewEnrolledCourses(user)) {
    return 'Masz dostęp do kursów przypisanych po zakupie albo przypisaniu.';
  }

  if (canManageBuyerProfile(user)) {
    if (user.hasLinkedPortalStudentAccount || user.hasStudentProfile) {
      return 'To jest widok kupującego. Kursy studenta zobaczysz po zalogowaniu kontem studenckim.';
    }

    return 'Konto kupującego. Po zakupie albo przypisaniu kursu dostęp pojawi się na koncie studenckim.';
  }

  if (isStaffUser(user)) {
    return 'Konto administracyjne. W aplikacji są widoki portalu kupującego i studenta.';
  }

  return 'Brak roli studenta ani klienta — widok kursów jest wyłączony.';
}
