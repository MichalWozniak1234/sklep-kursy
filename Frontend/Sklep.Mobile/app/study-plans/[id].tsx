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
import { AppText } from '@/design/components/AppText';
import { SelectField } from '@/design/components/SelectField';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getMyStudyPlanDetail, getMyStudyPlanSemester } from '@/my-courses/api';
import type { MyStudyPlanDetail, MyStudyPlanSemesterDetail } from '@/my-courses/types';

export default function StudyPlanDetailScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string }>();
  const planId = Number(params.id);
  const [plan, setPlan] = useState<MyStudyPlanDetail | null>(null);
  const [semester, setSemester] = useState<MyStudyPlanSemesterDetail | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSemester = useCallback(
    async (semesterNumber: number) => {
      if (!session) return;
      try {
        setSemester(await getMyStudyPlanSemester(session.token, planId, semesterNumber));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac semestru.');
      }
    },
    [planId, session],
  );

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !Number.isInteger(planId)) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const detail = await getMyStudyPlanDetail(session.token, planId);
        setPlan(detail);
        const first = detail.semesters[0]?.semesterNumber ?? 1;
        const nextSemester = selectedSemester ?? first;
        setSelectedSemester(nextSemester);
        await loadSemester(nextSemester);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac planu.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [loadSemester, planId, selectedSemester, session],
  );

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId, session]);

  return (
    <Screen
      title={plan?.name ?? 'Plan studiow'}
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
      ) : error && !plan ? (
        <InlineNotice tone="danger" title="Blad" description={error} />
      ) : plan ? (
        <>
          <View style={styles.hero}>
            <AppText tone="secondary">{plan.universityName}</AppText>
            <AppText size="small" tone="muted">
              {plan.studyForm} · {plan.studyType} · {plan.language}
            </AppText>
            {plan.advisorFullName ? (
              <AppText size="small" tone="muted">
                Opiekun: {plan.advisorFullName}
              </AppText>
            ) : null}
          </View>

          <SelectField
            options={plan.semesters.map((item) => ({
              id: item.semesterNumber,
              label: item.label || `Sem. ${item.semesterNumber}`,
            }))}
            selectedId={selectedSemester}
            onSelect={(id) => {
              setSelectedSemester(id);
              void loadSemester(id);
            }}
          />

          {!semester || semester.items.length === 0 ? (
            <EmptyState title="Brak przedmiotow" description="Ten semestr nie ma jeszcze pozycji." />
          ) : (
            <View style={styles.list}>
              {semester.items.map((item) => (
                <ListRow
                  key={item.id}
                  icon="book-outline"
                  title={item.title}
                  subtitle={`${item.code} · ${item.ects ?? '—'} ECTS`}
                  badge={item.enrollmentStatus || undefined}
                  showChevron={false}
                />
              ))}
            </View>
          )}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.lg,
    ...shadows.soft,
  },
  list: { gap: spacing.md },
});
