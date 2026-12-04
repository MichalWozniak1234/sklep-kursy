import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import {
  canManageBuyerProfile,
  canViewEnrolledCourses,
  canViewLecturerCourses,
  getInstitutionalEmailLabel,
  isStaffUser,
  requiresBuyerProfile,
} from '@/auth/profileState';
import type { CurrentUser } from '@/auth/types';
import { env } from '@/config/env';
import { InlineNotice } from '@/design/components/InlineNotice';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { SecondaryButton } from '@/design/components/SecondaryButton';
import { Skeleton } from '@/design/components/Skeleton';
import { radii, spacing } from '@/design/theme';
import { HomeListRow } from '@/home/components/HomeListRow';
import { HomeSection } from '@/home/components/HomeSection';
import { ProfileHero } from '@/profile/components/ProfileHero';

function initials(name: string, email: string) {
  const source = name.trim() || email.trim();
  const parts = source.split(/[\s@.]+/).filter(Boolean);
  const letters = (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
  return letters.toUpperCase() || '?';
}

function roleCaption(user: CurrentUser) {
  if (canViewEnrolledCourses(user)) {
    return 'Student';
  }
  if (canViewLecturerCourses(user)) {
    return 'Wykładowca';
  }
  if (canManageBuyerProfile(user)) {
    return 'Klient';
  }
  if (isStaffUser(user)) {
    return 'Konto';
  }
  return undefined;
}

function institutionalLine(user: CurrentUser) {
  const extra = user.institutionalEmail?.trim();
  if (!extra || extra.toLowerCase() === user.email.trim().toLowerCase()) {
    return undefined;
  }
  return `${getInstitutionalEmailLabel(user)} · ${extra}`;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { error, isHydrated, isSigningIn, logout, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const web = env.webUrl.replace(/\/$/, '');
  const isBuyer = user ? canManageBuyerProfile(user) : false;
  const needsBuyerProfile = user ? requiresBuyerProfile(user) && !user.hasStudentProfile : false;

  return (
    <Screen title="Profil">
      {!isHydrated ? (
        <View style={styles.loading}>
          <Skeleton height={112} radius={radii.xl} />
          <Skeleton height={20} width="28%" />
          <Skeleton height={132} radius={radii.lg} />
        </View>
      ) : user ? (
        <>
          <ProfileHero
            initials={initials(user.displayName, user.email)}
            caption={roleCaption(user)}
            name={user.displayName || user.userName || 'Konto'}
            email={user.email || undefined}
            extra={institutionalLine(user)}
          />

          {!user.isActive ? (
            <InlineNotice tone="danger" title="Konto jest nieaktywne" />
          ) : null}
          {user.isActive && !user.isEmailConfirmed ? (
            <InlineNotice
              tone="warning"
              title="Potwierdź adres e-mail"
              description="Zrobisz to w portalu, w danych konta."
            />
          ) : null}
          {needsBuyerProfile ? (
            <InlineNotice
              tone="info"
              title="Uzupełnij profil kupującego"
              description="Bez danych do zamówień nie kupisz kursu. Uzupełnisz je w portalu."
            />
          ) : null}

          <HomeSection title="Konto">
            <HomeListRow
              icon="lock-closed-outline"
              tone="navy"
              title="Hasło i dane konta"
              subtitle="Zmiana hasła w portalu"
              onPress={() => void Linking.openURL(`${web}/#my-profile`)}
            />
            {isBuyer ? (
              <HomeListRow
                icon="card-outline"
                tone="pink"
                title={needsBuyerProfile ? 'Uzupełnij profil kupującego' : 'Profil kupującego'}
                subtitle="Dane do zamówień i faktur"
                unread={needsBuyerProfile}
                onPress={() => void Linking.openURL(`${web}/#buyer-profile`)}
              />
            ) : null}
            {user.hasStudentProfile ? (
              <HomeListRow
                icon="school-outline"
                tone="cyan"
                title="Profil studencki"
                subtitle="Dane konta studenckiego"
                onPress={() => void Linking.openURL(`${web}/#student-profile`)}
              />
            ) : null}
          </HomeSection>

          <SecondaryButton
            iconRight="log-out-outline"
            onPress={() => void logout()}
            tone="danger"
          >
            Wyloguj
          </SecondaryButton>
        </>
      ) : (
        <>
          <ProfileHero
            name="Zaloguj się"
            description="Zaloguj się przez portal, żeby zarządzać kontem."
          />
          {error ? <InlineNotice tone="danger" title="Logowanie nieudane" description={error} /> : null}
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            {isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj przez portal'}
          </PrimaryButton>
          <HomeSection title="Aktualności">
            <HomeListRow
              icon="newspaper-outline"
              tone="navy"
              title="Aktualności"
              subtitle="Newsy z portalu"
              onPress={() => router.push('/news')}
            />
          </HomeSection>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: {
    gap: spacing.md,
  },
});
