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
import { getStudentMeetings } from '@/my-courses/api';
import { parseRouteInt } from '@/my-courses/filters';
import type { StudentCourseMeetingListItem } from '@/my-courses/types';
import { formatDateTime, formatTimeRange } from '@/utils/dates';

function attendanceLabel(status: StudentCourseMeetingListItem['myAttendanceStatus']) {
  if (status === 0) return { label: 'Nieobecny', tone: 'danger' as const };
  if (status === 1) return { label: 'Obecny', tone: 'success' as const };
  if (status === 2) return { label: 'Usprawiedliwiony', tone: 'warning' as const };
  return { label: 'Brak', tone: 'neutral' as const };
}

export default function MyCourseMeetingsScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string; deliveryId?: string }>();
  const courseId = parseRouteInt(params.id);
  const deliveryId = parseRouteInt(params.deliveryId);
  const [items, setItems] = useState<StudentCourseMeetingListItem[]>([]);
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
        setItems(await getStudentMeetings(session.token, courseId, deliveryId ?? undefined));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać spotkań.');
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
      title="Spotkania"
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
        <InlineNotice tone="danger" title="Nie można pobrać spotkań" description={error} />
      ) : items.length === 0 ? (
        <EmptyState icon="calendar-outline" title="Brak spotkań" description="Nie ma jeszcze zaplanowanych zajęć." />
      ) : (
        <View style={styles.list}>
          {items.map((item) => {
            const attendance = attendanceLabel(item.myAttendanceStatus);
            return (
              <ListRow
                key={item.id}
                icon="people-outline"
                title={item.topic || item.formName}
                subtitle={`${formatTimeRange(item.startAt, item.endAt)}${item.roomName ? ` · ${item.roomName}` : ''}`}
                meta={formatDateTime(item.startAt) ?? undefined}
                badge={attendance.label}
                badgeTone={attendance.tone}
                onPress={() => router.push(`/my-course/${courseId}/meeting/${item.id}`)}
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
