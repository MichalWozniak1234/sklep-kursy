import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { AppText } from '@/design/components/AppText';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getLecturerSyllabus } from '@/lecturer/api';
import { SyllabusAccordion } from '@/my-courses/components/syllabus/SyllabusAccordion';
import { getStudentSyllabus } from '@/my-courses/api';
import type { CourseSyllabus } from '@/my-courses/syllabusTypes';

type CourseSyllabusScreenProps = {
  courseId: number | null;
  variant: 'student' | 'lecturer';
};

export function CourseSyllabusScreen({ courseId, variant }: CourseSyllabusScreenProps) {
  const { session } = useAuth();
  const [syllabus, setSyllabus] = useState<CourseSyllabus | null>(null);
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

      const loader = variant === 'lecturer' ? getLecturerSyllabus : getStudentSyllabus;
      try {
        setSyllabus(await loader(session.token, courseId));
      } catch (err) {
        setSyllabus(null);
        setError(
          err instanceof ApiError && err.status === 404
            ? 'Nie znaleziono kursu lub nie masz do niego dostępu.'
            : err instanceof ApiError
              ? err.message
              : 'Nie udało się pobrać sylabusa.',
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, session, variant],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const heading = syllabus
    ? `${syllabus.code ? `${syllabus.code} · ` : ''}${syllabus.title}`
    : 'Sylabus przedmiotu';

  return (
    <Screen
      title="Sylabus"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          colors={[colors.accent]}
          onRefresh={() => void load('refresh')}
        />
      }
    >
      {!courseId ? (
        <InlineNotice
          tone="danger"
          title="Nieprawidłowy identyfikator"
          description="Nie udało się otworzyć sylabusa tego kursu."
        />
      ) : isLoading ? (
        <LoadingState rows={6} />
      ) : error ? (
        <InlineNotice tone="danger" title="Sylabus niedostępny" description={error} />
      ) : !syllabus || !syllabus.hasContent || syllabus.sections.length === 0 ? (
        <EmptyState
          icon="journal-outline"
          title="Sylabus nie jest jeszcze uzupełniony"
          description="Główny prowadzący nie dodał jeszcze treści sylabusa dla tego przedmiotu."
        />
      ) : (
        <>
          <View style={styles.hero}>
            <AppText size="caption" weight="bold" tone="onAccent" style={styles.eyebrow}>
              Syllabus przedmiotu
            </AppText>
            <AppText size="title" weight="bold" variant="display" tone="onAccent">
              {heading}
            </AppText>
            <View style={styles.meta}>
              {syllabus.ects != null ? (
                <View style={styles.chip}>
                  <AppText size="caption" weight="bold" tone="onAccent">
                    {syllabus.ects} ECTS
                  </AppText>
                </View>
              ) : null}
              {syllabus.durationHours > 0 ? (
                <View style={styles.chip}>
                  <AppText size="caption" weight="bold" tone="onAccent">
                    {syllabus.durationHours} godz.
                  </AppText>
                </View>
              ) : null}
              {syllabus.creditForm ? (
                <View style={styles.chip}>
                  <AppText size="caption" weight="bold" tone="onAccent">
                    {syllabus.creditForm}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>
          <SyllabusAccordion syllabus={syllabus} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    gap: spacing.sm,
    padding: spacing.lg,
    ...shadows.card,
  },
  eyebrow: {
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  chip: {
    borderColor: 'rgba(255, 255, 255, 0.28)',
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
});
