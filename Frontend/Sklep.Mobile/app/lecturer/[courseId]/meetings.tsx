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
import { getLecturerMeetings, type LecturerCourseMeetingListItem } from '@/lecturer/api';
import { formatDateTime } from '@/utils/dates';

export default function LecturerMeetingsScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ courseId: string }>();
  const courseId = Number(params.courseId);
  const [items, setItems] = useState<LecturerCourseMeetingListItem[]>([]);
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
        setItems(await getLecturerMeetings(session.token, courseId));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac spotkan.');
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
        <InlineNotice tone="danger" title="Blad" description={error} />
      ) : items.length === 0 ? (
        <EmptyState icon="calendar-outline" title="Brak spotkan" description="Nie ma zaplanowanych zajec." />
      ) : (
        <View style={styles.list}>
          {items.map((item) => (
            <ListRow
              key={item.id}
              icon="people-outline"
              title={item.topic || item.formName}
              subtitle={formatDateTime(item.startAt) ?? undefined}
              meta={`Frekwencja ${item.attendanceRecordedCount}/${item.attendanceTotalCount}`}
              badge={item.canEditAttendance ? 'Edycja' : 'Podglad'}
              onPress={() => router.push(`/lecturer/${courseId}/meeting/${item.id}`)}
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
