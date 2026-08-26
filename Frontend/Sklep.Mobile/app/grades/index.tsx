import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canViewEnrolledCourses } from '@/auth/profileState';
import { Chip } from '@/design/components/Chip';
import { EmptyState } from '@/design/components/EmptyState';
import { SelectField } from '@/design/components/SelectField';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { colors, spacing } from '@/design/theme';
import { getFinalGrades, getMyCoursesContext } from '@/my-courses/api';
import type { MyEnrollmentFinalGradeListItem, MyProgramSemester, MyStudyPlanListItem } from '@/my-courses/types';

export default function FinalGradesScreen() {
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const canView = user ? canViewEnrolledCourses(user) : false;
  const [studyPlans, setStudyPlans] = useState<MyStudyPlanListItem[]>([]);
  const [semesters, setSemesters] = useState<MyProgramSemester[]>([]);
  const [studyPlanId, setStudyPlanId] = useState<number | null>(null);
  const [semesterNumber, setSemesterNumber] = useState<number | null>(null);
  const [items, setItems] = useState<MyEnrollmentFinalGradeListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (
      mode: 'initial' | 'refresh' = 'initial',
      nextPlanId?: number | null,
      nextSemester?: number | null,
    ) => {
      if (!session || !canView) {
        setItems([]);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const context = await getMyCoursesContext(session.token, nextPlanId ?? studyPlanId ?? undefined);
        const planId =
          nextPlanId ??
          studyPlanId ??
          context.studyPlans.find((plan) => plan.isPrimary)?.id ??
          context.studyPlans[0]?.id ??
          null;
        const semester =
          nextSemester ??
          (context.programSemesters.some((item) => item.semesterNumber === semesterNumber)
            ? semesterNumber
            : null) ??
          context.defaultProgramSemesterNumber ??
          context.programSemesters[0]?.semesterNumber ??
          null;

        setStudyPlans(context.studyPlans);
        setSemesters(context.programSemesters);
        setStudyPlanId(planId);
        setSemesterNumber(semester);

        if (!planId || !semester) {
          setItems([]);
          return;
        }

        setItems(
          await getFinalGrades(session.token, {
            studyPlanId: planId,
            programSemesterNumber: semester,
          }),
        );
      } catch (err) {
        setItems([]);
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać ocen końcowych.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [canView, semesterNumber, session, studyPlanId],
  );

  useEffect(() => {
    void load();
  }, [canView, session]);

  return (
    <Screen
      title="Oceny końcowe"
      refreshControl={
        canView ? (
          <RefreshControl
            refreshing={isRefreshing}
            tintColor={colors.accent}
            colors={[colors.accent]}
            onRefresh={() => void load('refresh')}
          />
        ) : undefined
      }
    >
      {!isHydrated ? (
        <EmptyState title="Sprawdzam sesję" description="Odczytuję konto." />
      ) : !user ? (
        <>
          <EmptyState icon="log-in-outline" title="Zaloguj się" description="Oceny wymagają konta studenta." />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            Zaloguj przez web
          </PrimaryButton>
        </>
      ) : !canView ? (
        <EmptyState icon="lock-closed-outline" title="Brak dostępu" description="Widok dostępny dla studenta." />
      ) : (
        <>
          {studyPlans.length > 1 ? (
            <View style={styles.chips}>
              {studyPlans.map((plan) => (
                <Chip
                  key={plan.id}
                  label={plan.displayLabel || plan.name}
                  selected={plan.id === studyPlanId}
                  onPress={() => void load('initial', plan.id, null)}
                />
              ))}
            </View>
          ) : null}
          {semesters.length > 0 ? (
            <SelectField
              options={semesters.map((semester) => ({
                id: semester.semesterNumber,
                label: semester.academicSemesterLabel || semester.label,
              }))}
              selectedId={semesterNumber}
              onSelect={(id) => void load('initial', studyPlanId, id)}
            />
          ) : null}
          {error ? (
            <InlineNotice tone="danger" title="Błąd" description={error} />
          ) : isLoading ? (
            <LoadingState />
          ) : !studyPlanId || !semesterNumber ? (
            <EmptyState
              icon="ribbon-outline"
              title="Brak planu studiów"
              description="Oceny końcowe pojawią się po przypisaniu planu."
            />
          ) : items.length === 0 ? (
            <EmptyState icon="ribbon-outline" title="Brak ocen" description="Nie wystawiono jeszcze ocen końcowych." />
          ) : (
            <View style={styles.list}>
              {items.map((item) => (
                <ListRow
                  key={`${item.courseId}-${item.programSemesterNumber}`}
                  icon="ribbon-outline"
                  title={item.courseTitle}
                  subtitle={`${item.semesterName}${item.subjectEcts != null ? ` · ${item.subjectEcts} ECTS` : ''}`}
                  badge={item.gradeDisplay || item.gradeLabel || (item.isIssued ? 'Wystawiona' : 'Brak')}
                  badgeTone={item.isIssued ? 'success' : 'neutral'}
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  list: { gap: spacing.md },
});
