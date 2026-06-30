import * as Linking from 'expo-linking';

import { useAuth } from '@/auth/AuthProvider';
import {
  canManageBuyerProfile,
  canViewEnrolledCourses,
  getPortalViewLabel,
  getStudentAccessDescription,
  hasCompleteBuyerContext,
  requiresBuyerProfile,
} from '@/auth/profileState';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { SectionHeader } from '@/design/components/SectionHeader';
import { AppText } from '@/design/components/AppText';
import { env } from '@/config/env';

export default function ProfileScreen() {
  const { error, isHydrated, isSigningIn, logout, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const profileUrl = `${env.webUrl}/#buyer-profile`;

  return (
    <Screen title="Profil" subtitle="Logowanie i rejestracja zostaja w portalu WWW.">
      <SectionHeader title="Sesja" actionLabel={user ? getPortalViewLabel(user) : 'Brak sesji'} />
      {!isHydrated ? (
        <EmptyState title="Sprawdzam sesje" description="Odczytuje token z bezpiecznego storage." />
      ) : user ? (
        <>
          <InlineNotice
            title={user.displayName || user.email}
            description={`Role z portalu: ${user.roles.length > 0 ? user.roles.join(', ') : 'brak'}`}
          />

          <InlineNotice
            title={canViewEnrolledCourses(user) ? 'Dostep studenta aktywny' : 'Dostep studenta'}
            description={getStudentAccessDescription(user)}
          />

          {canManageBuyerProfile(user) ? (
            <InlineNotice
              title={requiresBuyerProfile(user) ? 'Profil kupujacego wymaga uzupelnienia' : 'Profil kupujacego aktywny'}
              description={
                requiresBuyerProfile(user)
                  ? 'Profil kupujacego pozostaje w portalu WWW. Po uzupelnieniu danych aplikacja odczyta stan z CurrentUser.'
                  : 'Konto moze korzystac z widoku kupujacego i natywnego koszyka.'
              }
            />
          ) : null}

          <AppText tone="secondary">Email: {user.email}</AppText>
          {user.institutionalEmail ? (
            <AppText tone="secondary">Email instytucjonalny: {user.institutionalEmail}</AppText>
          ) : null}
          <AppText tone="secondary">Profil studenta: {user.hasStudentProfile ? 'tak' : 'nie'}</AppText>
          <AppText tone="secondary">Profil kupujacego: {user.hasBuyerProfile ? 'tak' : 'nie'}</AppText>
          <AppText tone="secondary">
            Kontekst portalu: {hasCompleteBuyerContext(user) ? 'uzupelniony' : 'do uzupelnienia'}
          </AppText>

          {canManageBuyerProfile(user) ? (
            <PrimaryButton onPress={() => void Linking.openURL(profileUrl)}>
              {requiresBuyerProfile(user) ? 'Uzupelnij profil w webie' : 'Otworz profil w webie'}
            </PrimaryButton>
          ) : null}

          <PrimaryButton onPress={() => void logout()}>Wyloguj</PrimaryButton>
        </>
      ) : (
        <>
          <EmptyState
            title="Brak aktywnej sesji"
            description="Logowanie otworzy portal WWW i wroci do aplikacji przez deep link."
          />
          {error ? <InlineNotice title="Logowanie nieudane" description={error} /> : null}
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            {isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj przez web'}
          </PrimaryButton>
        </>
      )}
      <AppText tone="muted">Web: {env.webUrl}</AppText>
      <AppText tone="muted">Callback: {env.authRedirectUri}</AppText>
    </Screen>
  );
}
