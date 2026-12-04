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
import { AppText } from '@/design/components/AppText';
import { colors, spacing } from '@/design/theme';
import {
  getLecturerTaskSubmissions,
  type LecturerCourseTaskSubmissionsSummary,
} from '@/lecturer/api';

export default function LecturerSubmissionsScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ courseId: string; taskId: string }>();
  const courseId = Number(params.courseId);
  const taskId = Number(params.taskId);
  const [summary, setSummary] = useState<LecturerCourseTaskSubmissionsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !Number.isInteger(courseId) || !Number.isInteger(taskId)) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        setSummary(await getLecturerTaskSubmissions(session.token, courseId, taskId));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac oddan.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, session, taskId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen
      title={summary?.taskTitle ?? 'Oddania'}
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
      ) : error || !summary ? (
        <InlineNotice tone="danger" title="Blad" description={error ?? undefined} />
      ) : summary.submissions.length === 0 ? (
        <EmptyState title="Brak oddan" description="Nikt jeszcze nie oddal tego zadania." />
      ) : (
        <>
          <AppText size="small" tone="muted">
            Oddane {summary.submittedCount}/{summary.totalStudents} · Do sprawdzenia{' '}
            {summary.pendingReviewCount}
          </AppText>
          <View style={styles.list}>
            {summary.submissions.map((item) => (
              <ListRow
                key={item.id}
                icon="person-outline"
                title={item.studentFullName}
                subtitle={item.courseGroupName || item.institutionalEmail}
                badge={
                  item.gradedAt
                    ? 'Ocenione'
                    : item.hasSubmitted
                      ? 'Do oceny'
                      : 'Brak'
                }
                badgeTone={item.gradedAt ? 'success' : item.hasSubmitted ? 'warning' : 'neutral'}
                onPress={
                  item.hasSubmitted
                    ? () =>
                        router.push(
                          `/lecturer/${courseId}/task/${taskId}/submission/${item.id}`,
                        )
                    : undefined
                }
              />
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
});
