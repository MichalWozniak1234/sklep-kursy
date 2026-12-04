import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canCallLecturerApis, canViewLecturerCourses } from '@/auth/profileState';
import { EmptyState } from '@/design/components/EmptyState';
import { SelectField } from '@/design/components/SelectField';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { colors, spacing } from '@/design/theme';
import {
  getLecturerCourses,
  getLecturerCoursesContext,
  type LecturerCourseListItem,
} from '@/lecturer/api';
import { formatAcademicSemesterLabel, pickDefaultAcademicSemester } from '@/my-courses/semesterLabels';
import type { MyAcademicSemester } from '@/my-courses/types';

export default function LecturerCoursesScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const canView = user ? canViewLecturerCourses(user) : false;
  const canCall = user ? canCallLecturerApis(user) : false;
  const [semesters, setSemesters] = useState<MyAcademicSemester[]>([]);
  const [semesterId, setSemesterId] = useState<number | null>(null);
  const [items, setItems] = useState<LecturerCourseListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial', nextSemesterId?: number | null) => {
      if (!session || !canView || !canCall) {
        setItems([]);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const context = await getLecturerCoursesContext(session.token);
        const resolvedId =
          nextSemesterId ??
          (context.academicSemesters.some((item) => item.id === semesterId) ? semesterId : null) ??
          context.defaultSemesterId ??
          pickDefaultAcademicSemester(context.academicSemesters)?.id ??
          null;
        setSemesters(context.academicSemesters);
        setSemesterId(resolvedId);
        setItems(await getLecturerCourses(session.token, resolvedId ?? undefined));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać kursów wykładowcy.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [canCall, canView, semesterId, session],
  );

  useEffect(() => {
    void load();
  }, [canCall, canView, session]);

  return (
    <Screen
      title="Kursy wykładowcy"
      refreshControl={
        canView && canCall ? (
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
          <EmptyState icon="log-in-outline" title="Zaloguj się" description="Wymagane konto pracownika / wykładowcy." />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            Zaloguj przez web
          </PrimaryButton>
        </>
      ) : !canView ? (
        <EmptyState icon="lock-closed-outline" title="Brak dostępu" description="Ten widok jest dla wykładowców." />
      ) : !canCall ? (
        <EmptyState
          icon="lock-closed-outline"
          title="Zła strefa konta"
          description="API prowadzącego wymaga aktywnej strefy Employee. Przełącz strefę w portalu."
        />
      ) : (
        <>
          {semesters.length > 0 ? (
            <SelectField
              options={semesters.map((semester) => ({
                id: semester.id,
                label: formatAcademicSemesterLabel(semester),
              }))}
              selectedId={semesterId}
              onSelect={(id) => void load('initial', id)}
            />
          ) : null}
          {error ? (
            <InlineNotice tone="danger" title="Błąd" description={error} />
          ) : isLoading ? (
            <LoadingState />
          ) : items.length === 0 ? (
            <EmptyState
              icon="easel-outline"
              title="Brak kursów"
              description="Nie masz kursów w wybranym semestrze."
            />
          ) : (
            <View style={styles.list}>
              <ListRow
                icon="flask-outline"
                title="Wszystkie testy"
                subtitle="Lista testów ze wszystkich kursów"
                onPress={() => router.push('/lecturer/tests')}
              />
              {items.map((course) => (
                <ListRow
                  key={course.courseId}
                  icon="easel-outline"
                  title={course.title}
                  subtitle={`${course.code} · ${course.semesterName}`}
                  meta={`${course.enrolledStudentsCount} studentów · ${course.teachingRoleLabel}`}
                  onPress={() => router.push(`/lecturer/${course.courseId}`)}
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
