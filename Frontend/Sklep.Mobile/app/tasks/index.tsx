import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canViewEnrolledCourses } from '@/auth/profileState';
import { Chip } from '@/design/components/Chip';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { SelectField } from '@/design/components/SelectField';
import { colors, spacing } from '@/design/theme';
import { getGlobalTasks, getMyCoursesContext } from '@/my-courses/api';
import {
  emptyMyCoursesFilters,
  readStoredMyCoursesFilters,
  resolveMyCoursesFilters,
  writeStoredMyCoursesFilters,
  type MyCoursesFilterState,
} from '@/my-courses/filters';
import { formatAcademicSemesterLabel } from '@/my-courses/semesterLabels';
import { taskStatusMeta } from '@/my-courses/taskStatus';
import type { MyAcademicSemester, StudentCourseTaskListItem } from '@/my-courses/types';
import { formatDateTime } from '@/utils/dates';

/**
 * The API `pending` tab returns work that is not graded yet, so it mixes tasks still to hand in
 * with tasks already sent. Splitting it here keeps "Do oddania" honest.
 */
const TABS = [
  { id: 'todo', label: 'Do oddania', source: 'pending', empty: 'Nic nie czeka na oddanie.' },
  { id: 'submitted', label: 'Oddane', source: 'pending', empty: 'Nie oddałeś jeszcze żadnego zadania.' },
  { id: 'graded', label: 'Ocenione', source: 'recent', empty: 'Nie masz jeszcze ocenionych zadań.' },
  { id: 'overdue', label: 'Zaległe', source: 'incomplete', empty: 'Nie masz zaległych zadań.' },
] as const;

type TabId = (typeof TABS)[number]['id'];

function isOverdue(task: StudentCourseTaskListItem, now: Date) {
  if (!task.dueDate) {
    return false;
  }

  const due = new Date(task.dueDate).getTime();
  return !Number.isNaN(due) && due < now.getTime();
}

function filterForTab(items: StudentCourseTaskListItem[], tab: TabId, now = new Date()) {
  if (tab === 'todo') {
    return items.filter((task) => task.submissionStatus === 0 && !isOverdue(task, now));
  }
  if (tab === 'submitted') {
    return items.filter((task) => task.submissionStatus === 1);
  }
  return items;
}

export default function GlobalTasksScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const canView = user ? canViewEnrolledCourses(user) : false;
  const [tab, setTab] = useState<TabId>('todo');
  const [academicSemesters, setAcademicSemesters] = useState<MyAcademicSemester[]>([]);
  const [academicSemesterId, setAcademicSemesterId] = useState<number | null>(null);
  const [items, setItems] = useState<StudentCourseTaskListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtersRef = useRef<MyCoursesFilterState>(emptyMyCoursesFilters());
  const requestIdRef = useRef(0);
  const activeTab = TABS.find((item) => item.id === tab) ?? TABS[0];

  const persistFilters = useCallback((next: MyCoursesFilterState) => {
    filtersRef.current = next;
    setAcademicSemesterId(next.academicSemesterId);
    void writeStoredMyCoursesFilters(next);
  }, []);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial', nextSemesterId?: number | null) => {
      if (!session || !canView) {
        setItems([]);
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      const requestId = ++requestIdRef.current;
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);

      try {
        const stored = await readStoredMyCoursesFilters();
        if (requestId !== requestIdRef.current) {
          return;
        }

        const preferred: MyCoursesFilterState = {
          studyPlanId: filtersRef.current.studyPlanId ?? stored?.studyPlanId ?? null,
          programSemesterNumber:
            filtersRef.current.programSemesterNumber ?? stored?.programSemesterNumber ?? null,
          shopAcademicSemesterId:
            filtersRef.current.shopAcademicSemesterId ?? stored?.shopAcademicSemesterId ?? null,
          academicSemesterId:
            nextSemesterId !== undefined
              ? nextSemesterId
              : (filtersRef.current.academicSemesterId ?? stored?.academicSemesterId ?? null),
        };

        const context = await getMyCoursesContext(session.token, preferred.studyPlanId ?? undefined);
        if (requestId !== requestIdRef.current) {
          return;
        }

        const resolved = resolveMyCoursesFilters(context, preferred);
        setAcademicSemesters(context.academicSemesters ?? []);
        persistFilters(resolved);

        if (!resolved.academicSemesterId) {
          setItems([]);
          return;
        }

        const tasks = await getGlobalTasks(session.token, {
          academicSemesterId: resolved.academicSemesterId,
          tab: activeTab.source,
        });
        if (requestId !== requestIdRef.current) {
          return;
        }

        setItems(tasks.items);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }
        setItems([]);
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać zadań.');
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [activeTab.source, canView, persistFilters, session],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const visible = filterForTab(items, tab);

  return (
    <Screen
      title="Zadania"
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
          <EmptyState
            icon="log-in-outline"
            title="Zaloguj się"
            description="Zadania wymagają konta studenta."
          />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            Zaloguj przez portal
          </PrimaryButton>
        </>
      ) : !canView ? (
        <EmptyState
          icon="lock-closed-outline"
          title="Brak dostępu"
          description="Widok dostępny dla studenta."
        />
      ) : (
        <>
          <SelectField
            label="Semestr"
            placeholder="Wybierz semestr"
            options={academicSemesters.map((semester) => ({
              id: semester.id,
              label: formatAcademicSemesterLabel(semester),
            }))}
            selectedId={academicSemesterId}
            onSelect={(id) => void load('initial', id)}
          />

          <View style={styles.tabs}>
            {TABS.map((item) => (
              <Chip
                key={item.id}
                compact
                fill
                label={item.label}
                selected={tab === item.id}
                onPress={() => setTab(item.id)}
              />
            ))}
          </View>
          {error ? <InlineNotice tone="danger" title="Błąd" description={error} /> : null}
          {isLoading ? (
            <LoadingState />
          ) : academicSemesters.length === 0 || !academicSemesterId ? (
            <EmptyState
              icon="calendar-outline"
              title="Brak semestru"
              description="Wybierz semestr powyżej, aby zobaczyć zadania."
            />
          ) : visible.length === 0 ? (
            <EmptyState icon="checkbox-outline" title="Brak zadań" description={activeTab.empty} />
          ) : (
            <View style={styles.list}>
              {visible.map((task) => {
                const status = taskStatusMeta(task);
                return (
                  <ListRow
                    key={`${task.courseId}-${task.id}`}
                    icon="document-text-outline"
                    title={task.title}
                    subtitle={task.courseTitle}
                    meta={
                      task.submissionStatus === 0
                        ? task.dueDate
                          ? `Termin: ${formatDateTime(task.dueDate)}`
                          : 'Bez terminu'
                        : task.submittedAt
                          ? `Oddano: ${formatDateTime(task.submittedAt)}`
                          : undefined
                    }
                    badge={status.label}
                    badgeTone={status.tone}
                    onPress={() => router.push(`/my-course/${task.courseId}/task/${task.id}`)}
                  />
                );
              })}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: {
    alignItems: 'stretch',
    flexDirection: 'row',
    flexGrow: 0,
    gap: spacing.sm,
  },
  list: { gap: spacing.md },
});
