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
import { getCourseTests } from '@/my-courses/api';
import type { StudentCourseTestListItem } from '@/my-courses/types';
import { formatDateTime } from '@/utils/dates';

export default function CourseTestsScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string }>();
  const courseId = Number(params.id);
  const [items, setItems] = useState<StudentCourseTestListItem[]>([]);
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
        setItems(await getCourseTests(session.token, courseId));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać testów.');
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
      title="Testy kursu"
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
        <InlineNotice tone="danger" title="Błąd" description={error} />
      ) : items.length === 0 ? (
        <EmptyState icon="flask-outline" title="Brak testów" description="W tym kursie nie ma jeszcze testów." />
      ) : (
        <View style={styles.list}>
          {items.map((test) => (
            <ListRow
              key={test.id}
              icon="flask-outline"
              title={test.title}
              subtitle={test.formName}
              meta={test.dueDate ? `Termin: ${formatDateTime(test.dueDate)}` : undefined}
              onPress={() => router.push(`/my-course/${courseId}/test/${test.id}`)}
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
