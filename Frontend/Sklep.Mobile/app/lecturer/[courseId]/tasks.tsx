import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { colors, spacing } from '@/design/theme';
import { getLecturerCourseDetail, getLecturerTasks, type LecturerCourseTaskListItem } from '@/lecturer/api';
import { formatDateTime } from '@/utils/dates';

export default function LecturerTasksScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ courseId: string }>();
  const courseId = Number(params.courseId);
  const [items, setItems] = useState<LecturerCourseTaskListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !Number.isInteger(courseId)) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const detail = await getLecturerCourseDetail(session.token, courseId);
        const deliveryId = detail.deliveries[0]?.id;
        setItems(await getLecturerTasks(session.token, courseId, deliveryId));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac zadan.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, session],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen
      title="Zadania"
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
        <InlineNotice tone="danger" title="Blad" description={error} />
      ) : items.length === 0 ? (
        <EmptyState icon="checkbox-outline" title="Brak zadan" description="Nie utworzono jeszcze zadan." />
      ) : (
        <View style={styles.list}>
          {items.map((task) => (
            <ListRow
              key={task.id}
              icon="document-text-outline"
              title={task.title}
              subtitle={task.dueDate ? `Termin: ${formatDateTime(task.dueDate)}` : 'Bez terminu'}
              meta={`Oddane ${task.submittedCount} · Do sprawdzenia ${task.pendingReviewCount}`}
              onPress={() => router.push(`/lecturer/${courseId}/task/${task.id}/submissions`)}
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
