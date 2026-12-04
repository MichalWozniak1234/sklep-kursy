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
import { getMyTests } from '@/my-courses/api';
import type { StudentCourseTestListItem } from '@/my-courses/types';
import { formatDateTime } from '@/utils/dates';

export default function StudentTestsScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const canView = user ? canViewEnrolledCourses(user) : false;
  const [items, setItems] = useState<StudentCourseTestListItem[]>([]);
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
        setItems(await getMyTests(session.token));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać testów.');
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
      title="Testy"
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
        <EmptyState title="Sprawdzam sesję" description="Odczytuję konto." />
      ) : !user ? (
        <>
          <EmptyState icon="flask-outline" title="Zaloguj się" description="Testy są dostępne na koncie studenta." />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            {isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj przez web'}
          </PrimaryButton>
        </>
      ) : !canView ? (
        <EmptyState icon="lock-closed-outline" title="Brak dostępu" description="Testy są widoczne po uzyskaniu dostępu studenta." />
      ) : error ? (
        <InlineNotice tone="danger" title="Błąd" description={error} />
      ) : isLoading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <EmptyState icon="flask-outline" title="Brak testów" description="Nie opublikowano jeszcze testów na Twoich kursach." />
      ) : (
        <View style={styles.list}>
          {items.map((test) => (
            <ListRow
              key={test.id}
              icon="flask-outline"
              title={test.title}
              subtitle={test.courseTitle}
              meta={test.dueDate ? `Termin: ${formatDateTime(test.dueDate)}` : test.formName}
              onPress={() => router.push(`/my-course/${test.courseId}/test/${test.id}`)}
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
