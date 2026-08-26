import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canViewEnrolledCourses } from '@/auth/profileState';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { colors, spacing } from '@/design/theme';
import { getMyStudyPlans } from '@/my-courses/api';
import type { MyStudyPlanListItem } from '@/my-courses/types';

export default function StudyPlansScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const canView = user ? canViewEnrolledCourses(user) : false;
  const [items, setItems] = useState<MyStudyPlanListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !canView) {
        setItems([]);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        setItems(await getMyStudyPlans(session.token));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac planow studiow.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [canView, session],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen
      title="Plany studiow"
      refreshControl={
        canView ? (
          <RefreshControl
            refreshing={isRefreshing}
            tintColor={colors.accent}
            colors={[colors.accent]}
            onRefresh={() => void load('refresh')}
          />
        ) : undefined
      }
    >
      {!isHydrated ? (
        <EmptyState title="Sprawdzam sesje" description="Odczytuje konto." />
      ) : !user ? (
        <>
          <EmptyState icon="log-in-outline" title="Zaloguj sie" description="Plany wymagaja konta studenta." />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            Zaloguj przez web
          </PrimaryButton>
        </>
      ) : !canView ? (
        <EmptyState icon="lock-closed-outline" title="Brak dostepu" description="Widok dostepny dla studenta." />
      ) : error ? (
        <InlineNotice tone="danger" title="Blad" description={error} />
      ) : isLoading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <EmptyState icon="map-outline" title="Brak planow" description="Nie przypisano jeszcze planu studiow." />
      ) : (
        <View style={styles.list}>
          {items.map((plan) => (
            <ListRow
              key={plan.id}
              icon="map-outline"
              title={plan.displayLabel || plan.name}
              subtitle={plan.code}
              badge={plan.isPrimary ? 'Glowny' : plan.badgeLabel}
              badgeTone={plan.isPrimary ? 'accent' : 'neutral'}
              onPress={() => router.push(`/study-plans/${plan.id}`)}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
});
