import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { Chip } from '@/design/components/Chip';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getCourseGrades, getMyCourseDetail, pickCourseDeliveryId } from '@/my-courses/api';
import { parseRouteInt } from '@/my-courses/filters';
import type { MyCourseDelivery, MyEnrollmentGrades } from '@/my-courses/types';

export default function MyCourseGradesScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string; deliveryId?: string }>();
  const courseId = parseRouteInt(params.id);
  const preferredDeliveryId = parseRouteInt(params.deliveryId);
  const [deliveries, setDeliveries] = useState<MyCourseDelivery[]>([]);
  const [deliveryId, setDeliveryId] = useState<number | null>(preferredDeliveryId);
  const [grades, setGrades] = useState<MyEnrollmentGrades | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial', nextDeliveryId?: number | null) => {
      if (!session || !courseId) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const course = await getMyCourseDetail(session.token, courseId);
        const resolvedId = pickCourseDeliveryId(
          course.deliveries,
          nextDeliveryId ?? preferredDeliveryId,
        );
        setDeliveries(course.deliveries);
        setDeliveryId(resolvedId);
        if (!resolvedId) {
          setGrades(null);
          return;
        }
        setGrades(await getCourseGrades(session.token, courseId, resolvedId));
      } catch (err) {
        setGrades(null);
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać punktów.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, preferredDeliveryId, session],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const summary = grades?.summary;
  const lockDelivery = preferredDeliveryId != null;

  return (
    <Screen
      title="Punkty"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          colors={[colors.accent]}
          onRefresh={() => void load('refresh', deliveryId)}
        />
      }
    >
      {!lockDelivery && deliveries.length > 1 ? (
        <View style={styles.chips}>
          {deliveries.map((delivery) => (
            <Chip
              key={delivery.id}
              label={delivery.formName}
              selected={delivery.id === deliveryId}
              onPress={() => void load('initial', delivery.id)}
            />
          ))}
        </View>
      ) : null}

      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <InlineNotice tone="danger" title="Nie można pobrać punktów" description={error} />
      ) : !deliveryId ? (
        <EmptyState
          icon="stats-chart-outline"
          title="Brak formy zajęć"
          description="Ten kurs nie ma jeszcze formy realizacji."
        />
      ) : !grades || grades.components.length === 0 ? (
        <EmptyState icon="stats-chart-outline" title="Brak punktów" description="Nie ma jeszcze komponentów punktacji." />
      ) : (
        <>
          {summary ? (
            <View style={styles.summary}>
              <AppText size="small" tone="muted">
                {grades.formName || 'Podsumowanie'}
              </AppText>
              <AppText size="title" weight="bold" variant="display">
                {summary.percentage.toFixed(0)}%
              </AppText>
              <AppText tone="secondary">
                {summary.totalEarned}/{summary.totalMax} pkt
                {summary.finalGrade != null ? ` · ocena ${summary.finalGrade}` : ''}
              </AppText>
            </View>
          ) : null}
          <View style={styles.list}>
            {grades.components.map((component) => (
              <ListRow
                key={component.id}
                icon="ribbon-outline"
                title={component.title}
                subtitle={`${component.myEarnedPoints ?? '—'} / ${component.maxPoints} pkt`}
                badge={component.isFromTask ? 'Zadanie' : 'Ocena'}
                showChevron={false}
              />
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  summary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.lg,
    ...shadows.soft,
  },
  list: { gap: spacing.md },
});
