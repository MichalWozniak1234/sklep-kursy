import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { toPlainText } from '@/courses/richText';
import { Badge } from '@/design/components/Badge';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getLecturerCourseDetail, type LecturerCourseDetail } from '@/lecturer/api';
import { SyllabusPanel } from '@/my-courses/components/SyllabusPanel';

export default function LecturerCourseDetailScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ courseId: string }>();
  const courseId = Number(params.courseId);
  const [course, setCourse] = useState<LecturerCourseDetail | null>(null);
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
        setCourse(await getLecturerCourseDetail(session.token, courseId));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać kursu.');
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
      title={course?.title ?? 'Kurs wykładowcy'}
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
      ) : error || !course ? (
        <InlineNotice tone="danger" title="Błąd" description={error ?? undefined} />
      ) : (
        <>
          <View style={styles.hero}>
            <Badge label={course.teachingRoleLabel} tone="info" />
            <AppText size="title" weight="bold" variant="display">
              {course.subjectTitle || course.title}
            </AppText>
            {course.code ? (
              <AppText size="small" variant="mono" tone="muted">
                {course.code}
              </AppText>
            ) : null}
            <AppText tone="secondary">{toPlainText(course.description) || 'Brak opisu.'}</AppText>
            <AppText size="small" tone="muted">
              {course.enrolledStudentsCount} studentów
            </AppText>
          </View>
          <View style={styles.links}>
            <ListRow
              icon="calendar-outline"
              title="Spotkania i frekwencja"
              onPress={() => router.push(`/lecturer/${courseId}/meetings`)}
            />
            <ListRow
              icon="checkbox-outline"
              title="Zadania i oddania"
              onPress={() => router.push(`/lecturer/${courseId}/tasks`)}
            />
            <ListRow
              icon="flask-outline"
              title="Testy kursu"
              onPress={() => router.push(`/lecturer/${courseId}/tests`)}
            />
            <ListRow
              icon="cloud-download-outline"
              title="Materiały"
              onPress={() => router.push(`/lecturer/${courseId}/materials`)}
            />
            <SyllabusPanel
              courseId={course.courseId}
              hasSyllabus={course.hasSyllabus}
              variant="lecturer"
            />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.lg,
    ...shadows.soft,
  },
  links: { gap: spacing.md },
});
