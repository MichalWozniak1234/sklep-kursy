import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { AppText } from '@/design/components/AppText';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { colors, spacing } from '@/design/theme';
import { getMyCourseDetail } from '@/my-courses/api';
import { MyCourseFormsItem } from '@/my-courses/components/MyCourseFormsItem';
import { SyllabusPanel } from '@/my-courses/components/SyllabusPanel';
import { parseRouteInt } from '@/my-courses/filters';
import type { MyCourseDetail } from '@/my-courses/types';

export default function MyCourseDetailScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string }>();
  const courseId = parseRouteInt(params.id);
  const [course, setCourse] = useState<MyCourseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !courseId) {
        setIsLoading(false);
        return;
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        setCourse(await getMyCourseDetail(session.token, courseId));
      } catch (err) {
        setCourse(null);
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
      title={course?.title ?? 'Mój kurs'}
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
      ) : error || !course ? (
        <InlineNotice tone="danger" title="Kurs niedostępny" description={error ?? undefined} />
      ) : (
        <>
          {course.code ? (
            <AppText size="small" tone="muted">
              {course.code}
            </AppText>
          ) : null}
          {course.deliveries.length === 0 ? (
            <EmptyState
              icon="easel-outline"
              title="Brak form zajęć"
              description="Ten kurs nie ma jeszcze przypisanych form realizacji."
            />
          ) : (
            <View style={styles.forms}>
              <MyCourseFormsItem
                course={{
                  enrollmentId: course.enrollmentId,
                  courseId: course.courseId,
                  title: course.subjectTitle || course.title,
                  code: course.code,
                  categoryName: course.categoryName,
                  imageUrl: null,
                  durationMinutes: course.durationMinutes,
                  status: course.status,
                  statusLabel: course.statusLabel,
                  activatedAt: course.activatedAt,
                  progressPercentage: course.progressPercentage,
                  deliveries: course.deliveries.map((delivery) => ({
                    id: delivery.id,
                    formName: delivery.formName,
                    sortOrder: delivery.sortOrder,
                  })),
                }}
                showTitle={false}
                onPressDelivery={(nextCourseId, deliveryId) =>
                  router.push(`/my-course/${nextCourseId}/form/${deliveryId}`)
                }
              />
            </View>
          )}
          <SyllabusPanel
            courseId={course.courseId}
            hasSyllabus={course.hasSyllabus}
            variant="student"
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  forms: {
    gap: spacing.md,
  },
});
