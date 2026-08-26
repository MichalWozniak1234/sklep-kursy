import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canViewLecturerCourses } from '@/auth/profileState';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { colors, spacing } from '@/design/theme';
import { getLecturerTests, type LecturerCourseTestListItem } from '@/lecturer/api';
import { formatDateTime } from '@/utils/dates';

export default function LecturerAllTestsScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const canView = user ? canViewLecturerCourses(user) : false;
  const [items, setItems] = useState<LecturerCourseTestListItem[]>([]);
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
        setItems(await getLecturerTests(session.token));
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
          <EmptyState icon="log-in-outline" title="Zaloguj się" description="Wymagane konto wykładowcy." />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            Zaloguj przez web
          </PrimaryButton>
        </>
      ) : !canView ? (
        <EmptyState icon="lock-closed-outline" title="Brak dostępu" description="Widok dla wykładowców." />
      ) : error ? (
        <InlineNotice tone="danger" title="Błąd" description={error} />
      ) : isLoading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <EmptyState icon="flask-outline" title="Brak testów" description="Nie masz jeszcze testów." />
      ) : (
        <View style={styles.list}>
          {items.map((test) => (
            <ListRow
              key={test.id}
              icon="flask-outline"
              title={test.title}
              subtitle={`${test.courseTitle} · ${test.formName}`}
              meta={test.dueDate ? `Termin: ${formatDateTime(test.dueDate)}` : undefined}
              onPress={() => router.push(`/lecturer/${test.courseId}/test/${test.id}`)}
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
