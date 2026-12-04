import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { Badge } from '@/design/components/Badge';
import { InlineNotice } from '@/design/components/InlineNotice';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getStudentMeetingDetail } from '@/my-courses/api';
import type { StudentCourseMeetingDetail } from '@/my-courses/types';
import { formatDateTime, formatTimeRange } from '@/utils/dates';

export default function MyCourseMeetingDetailScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string; meetingId: string }>();
  const courseId = Number(params.id);
  const meetingId = Number(params.meetingId);
  const [meeting, setMeeting] = useState<StudentCourseMeetingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !Number.isInteger(courseId) || !Number.isInteger(meetingId)) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        setMeeting(await getStudentMeetingDetail(session.token, courseId, meetingId));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac spotkania.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, meetingId, session],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen
      title="Spotkanie"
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
        <LoadingState rows={2} />
      ) : error || !meeting ? (
        <InlineNotice tone="danger" title="Blad" description={error ?? undefined} />
      ) : (
        <View style={styles.card}>
          <Badge label={meeting.formName} tone="info" />
          <AppText size="title" weight="bold" variant="display">
            {meeting.topic || 'Zajecia'}
          </AppText>
          <AppText tone="secondary">{formatDateTime(meeting.startAt)}</AppText>
          <AppText tone="secondary">{formatTimeRange(meeting.startAt, meeting.endAt)}</AppText>
          {meeting.roomName ? <AppText tone="secondary">Sala: {meeting.roomName}</AppText> : null}
          {meeting.lecturerFullName ? (
            <AppText tone="secondary">Wykladowca: {meeting.lecturerFullName}</AppText>
          ) : null}
          {meeting.notes ? <AppText tone="muted">{meeting.notes}</AppText> : null}
          <AppText weight="semibold">
            Frekwencja:{' '}
            {meeting.myAttendanceStatus === 1
              ? 'obecny'
              : meeting.myAttendanceStatus === 0
                ? 'nieobecny'
                : meeting.myAttendanceStatus === 2
                  ? 'usprawiedliwiony'
                  : 'brak wpisu'}
          </AppText>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.lg,
    ...shadows.soft,
  },
});
