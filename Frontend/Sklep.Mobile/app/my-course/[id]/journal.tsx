import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { SectionHeader } from '@/design/components/SectionHeader';
import { colors, spacing } from '@/design/theme';
import { getCourseGrades, getMyCourseDetail, getStudentMeetings, pickCourseDeliveryId } from '@/my-courses/api';
import type { MyEnrollmentGrades, StudentCourseMeetingListItem } from '@/my-courses/types';
import { formatDateTime } from '@/utils/dates';

export default function MyCourseJournalScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string }>();
  const courseId = Number(params.id);
  const [grades, setGrades] = useState<MyEnrollmentGrades | null>(null);
  const [meetings, setMeetings] = useState<StudentCourseMeetingListItem[]>([]);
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
        const course = await getMyCourseDetail(session.token, courseId);
        const deliveryId = pickCourseDeliveryId(course.deliveries);
        const [gradesData, meetingsData] = await Promise.all([
          deliveryId
            ? getCourseGrades(session.token, courseId, deliveryId)
            : Promise.resolve(null),
          getStudentMeetings(session.token, courseId, deliveryId ?? undefined),
        ]);
        setGrades(gradesData);
        setMeetings(meetingsData);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać dziennika.');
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
      title="Dziennik"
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
        <LoadingState rows={4} />
      ) : error ? (
        <InlineNotice tone="danger" title="Błąd" description={error} />
      ) : (
        <>
          <SectionHeader title="Oceny" actionLabel={grades ? `${grades.components.length}` : '0'} />
          {!grades || grades.components.length === 0 ? (
            <EmptyState title="Brak ocen" description="Komponenty ocen pojawia sie po wystawieniu." />
          ) : (
            <View style={styles.list}>
              {grades.components.map((component) => (
                <ListRow
                  key={component.id}
                  icon="ribbon-outline"
                  title={component.title}
                  subtitle={`${component.myEarnedPoints ?? '—'} / ${component.maxPoints}`}
                  showChevron={false}
                />
              ))}
            </View>
          )}

          <SectionHeader title="Frekwencja" actionLabel={`${meetings.length}`} />
          {meetings.length === 0 ? (
            <EmptyState title="Brak spotkan" description="Nie ma jeszcze zajec w dzienniku." />
          ) : (
            <View style={styles.list}>
              {meetings.map((meeting) => (
                <ListRow
                  key={meeting.id}
                  icon="checkmark-circle-outline"
                  title={meeting.topic || meeting.formName}
                  subtitle={formatDateTime(meeting.startAt) ?? undefined}
                  badge={
                    meeting.myAttendanceStatus === 1
                      ? 'Obecny'
                      : meeting.myAttendanceStatus === 0
                        ? 'Nieobecny'
                        : meeting.myAttendanceStatus === 2
                          ? 'Uspraw.'
                          : 'Brak'
                  }
                  badgeTone={
                    meeting.myAttendanceStatus === 1
                      ? 'success'
                      : meeting.myAttendanceStatus === 0
                        ? 'danger'
                        : 'neutral'
                  }
                  showChevron={false}
                />
              ))}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
});
