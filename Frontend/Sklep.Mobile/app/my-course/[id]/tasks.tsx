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
import { getCourseTasks } from '@/my-courses/api';
import { parseRouteInt } from '@/my-courses/filters';
import { taskStatusMeta } from '@/my-courses/taskStatus';
import type { StudentCourseTaskListItem } from '@/my-courses/types';
import { formatDateTime } from '@/utils/dates';

export default function MyCourseTasksScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string; deliveryId?: string }>();
  const courseId = parseRouteInt(params.id);
  const deliveryId = parseRouteInt(params.deliveryId);
  const [items, setItems] = useState<StudentCourseTaskListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !courseId) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        setItems(await getCourseTasks(session.token, courseId, deliveryId ?? undefined));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać zadań.');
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
      title="Zadania kursu"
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
        <InlineNotice tone="danger" title="Nie można pobrać zadań" description={error} />
      ) : items.length === 0 ? (
        <EmptyState icon="checkbox-outline" title="Brak zadań" description="W tej formie zajęć nie ma jeszcze zadań." />
      ) : (
        <View style={styles.list}>
          {items.map((task) => {
            const status = taskStatusMeta(task);
            return (
              <ListRow
                key={task.id}
                icon="document-text-outline"
                title={task.title}
                subtitle={task.formName}
                meta={task.dueDate ? `Termin: ${formatDateTime(task.dueDate)}` : undefined}
                badge={status.label}
                badgeTone={status.tone}
                onPress={() => router.push(`/my-course/${courseId}/task/${task.id}`)}
              />
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
});
