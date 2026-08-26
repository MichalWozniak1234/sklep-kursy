import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { AppText } from '@/design/components/AppText';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getAttendanceStats } from '@/my-courses/api';
import { parseRouteInt } from '@/my-courses/filters';
import type { StudentCourseAttendanceStats } from '@/my-courses/types';

export default function MyCourseAttendanceScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string; deliveryId?: string }>();
  const courseId = parseRouteInt(params.id);
  const deliveryId = parseRouteInt(params.deliveryId);
  const [stats, setStats] = useState<StudentCourseAttendanceStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !courseId) {
        setIsLoading(false);
        return;
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        setStats(await getAttendanceStats(session.token, courseId, deliveryId ?? undefined));
      } catch (err) {
        setStats(null);
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać obecności.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, deliveryId, session],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen
      title="Obecność"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          colors={[colors.accent]}
          onRefresh={() => void load('refresh')}
        />
      }
    >
      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <InlineNotice tone="danger" title="Nie można pobrać obecności" description={error} />
      ) : !stats || stats.meetingsCount === 0 ? (
        <EmptyState
          icon="checkmark-done-outline"
          title="Brak wpisów obecności"
          description="Dla tej formy zajęć nie ma jeszcze spotkań z frekwencją."
        />
      ) : (
        <>
          <View style={styles.summary}>
            <AppText size="small" tone="muted">
              Spotkania
            </AppText>
            <AppText size="title" weight="bold" variant="display">
              {stats.presentCount}/{stats.meetingsCount}
            </AppText>
            <AppText tone="secondary">obecności na zaplanowanych zajęciach</AppText>
          </View>
          <View style={styles.list}>
            <ListRow
              icon="checkmark-circle-outline"
              title="Obecni"
              subtitle={`${stats.presentCount}`}
              showChevron={false}
            />
            <ListRow
              icon="close-circle-outline"
              title="Nieobecni"
              subtitle={`${stats.absenceCount}`}
              showChevron={false}
            />
            <ListRow
              icon="alert-circle-outline"
              title="Usprawiedliwieni"
              subtitle={`${stats.excusedCount}`}
              showChevron={false}
            />
            <ListRow
              icon="help-circle-outline"
              title="Bez wpisu"
              subtitle={`${stats.unmarkedCount}`}
              showChevron={false}
            />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.lg,
    ...shadows.soft,
  },
  list: {
    gap: spacing.md,
  },
});
