import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import {
  canCallStudentApis,
  canViewEnrolledCourses,
  getStudentAccessDescription,
} from '@/auth/profileState';
import { AppText } from '@/design/components/AppText';
import { EmptyState } from '@/design/components/EmptyState';
import { FilterChips } from '@/design/components/FilterChips';
import { InlineNotice } from '@/design/components/InlineNotice';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { SectionHeader } from '@/design/components/SectionHeader';
import { SelectField } from '@/design/components/SelectField';
import { colors, spacing } from '@/design/theme';
import { getMyCourses, getMyCoursesContext } from '@/my-courses/api';
import { MyCourseFormsItem } from '@/my-courses/components/MyCourseFormsItem';
import {
  emptyMyCoursesFilters,
  formatCourseCount,
  readStoredMyCoursesFilters,
  resolveMyCoursesFilters,
  writeStoredMyCoursesFilters,
  type MyCoursesFilterState,
} from '@/my-courses/filters';
import { formatAcademicSemesterLabel, formatProgramSemesterLabel } from '@/my-courses/semesterLabels';
import type { MyAcademicSemester, MyCourseListItem, MyProgramSemester, MyStudyPlanListItem } from '@/my-courses/types';

function loadErrorMessage(err: unknown, fallback: string) {
  return err instanceof ApiError ? err.message : fallback;
}

export default function MyCoursesScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const hasStudentAccess = user ? canViewEnrolledCourses(user) : false;
  const canCallStudent = user ? canCallStudentApis(user) : false;
  const token = session?.token;

  const [studyPlans, setStudyPlans] = useState<MyStudyPlanListItem[]>([]);
  const [programSemesters, setProgramSemesters] = useState<MyProgramSemester[]>([]);
  const [shopSemesters, setShopSemesters] = useState<MyAcademicSemester[]>([]);
  const [studyPlanId, setStudyPlanId] = useState<number | null>(null);
  const [programSemesterNumber, setProgramSemesterNumber] = useState<number | null>(null);
  const [shopSemesterId, setShopSemesterId] = useState<number | null>(null);
  const [programCourses, setProgramCourses] = useState<MyCourseListItem[]>([]);
  const [shopCourses, setShopCourses] = useState<MyCourseListItem[]>([]);
  const [isProgramLoading, setIsProgramLoading] = useState(true);
  const [isShopLoading, setIsShopLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtersRef = useRef<MyCoursesFilterState>(emptyMyCoursesFilters());
  const programCoursesRef = useRef<MyCourseListItem[]>([]);
  const shopCoursesRef = useRef<MyCourseListItem[]>([]);
  const programRequestIdRef = useRef(0);
  const shopRequestIdRef = useRef(0);
  const contextRequestIdRef = useRef(0);
  programCoursesRef.current = programCourses;
  shopCoursesRef.current = shopCourses;

  const hasProgram = studyPlans.length > 0 || programSemesters.length > 0;

  const persistFilters = useCallback((next: MyCoursesFilterState) => {
    filtersRef.current = next;
    setStudyPlanId(next.studyPlanId);
    setProgramSemesterNumber(next.programSemesterNumber);
    setShopSemesterId(next.shopAcademicSemesterId);
    void writeStoredMyCoursesFilters(next);
  }, []);

  const loadProgramCourses = useCallback(
    async (
      mode: 'initial' | 'silent',
      planId: number | null,
      semester: number | null,
    ) => {
      if (!token) {
        return;
      }

      const requestId = ++programRequestIdRef.current;
      if (programCoursesRef.current.length === 0) {
        setIsProgramLoading(true);
      }

      try {
        const nextProgram =
          planId && semester
            ? await getMyCourses(token, {
                studyPlanId: planId,
                programSemesterNumber: semester,
                hydrateDeliveries: true,
              })
            : [];
        if (requestId !== programRequestIdRef.current) {
          return;
        }
        setProgramCourses(nextProgram);
        setError(null);
      } catch (err) {
        if (requestId !== programRequestIdRef.current) {
          return;
        }
        if (mode !== 'silent') {
          setProgramCourses([]);
        }
        setError(loadErrorMessage(err, 'Nie udało się pobrać listy Twoich kursów.'));
      } finally {
        if (requestId === programRequestIdRef.current) {
          setIsProgramLoading(false);
        }
      }
    },
    [token],
  );

  const loadShopCourses = useCallback(
    async (mode: 'initial' | 'silent', nextShopId: number | null) => {
      if (!token) {
        return;
      }

      const requestId = ++shopRequestIdRef.current;
      if (shopCoursesRef.current.length === 0) {
        setIsShopLoading(true);
      }

      try {
        const nextShop = nextShopId
          ? await getMyCourses(token, {
              source: 'shop',
              academicSemesterId: nextShopId,
              hydrateDeliveries: true,
            })
          : [];
        if (requestId !== shopRequestIdRef.current) {
          return;
        }
        setShopCourses(nextShop);
        setError(null);
      } catch (err) {
        if (requestId !== shopRequestIdRef.current) {
          return;
        }
        if (mode !== 'silent') {
          setShopCourses([]);
        }
        setError(loadErrorMessage(err, 'Nie udało się pobrać listy Twoich kursów.'));
      } finally {
        if (requestId === shopRequestIdRef.current) {
          setIsShopLoading(false);
        }
      }
    },
    [token],
  );

  const load = useCallback(
    async (mode: 'initial' | 'refresh' | 'silent' = 'initial') => {
      if (!token || !hasStudentAccess || !canCallStudent) {
        setProgramCourses([]);
        setShopCourses([]);
        setIsProgramLoading(false);
        setIsShopLoading(false);
        setIsRefreshing(false);
        return;
      }

      const requestId = ++contextRequestIdRef.current;
      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else if (programCoursesRef.current.length === 0) {
        setIsProgramLoading(true);
        if (shopCoursesRef.current.length === 0) {
          setIsShopLoading(true);
        }
      } else if (shopCoursesRef.current.length === 0) {
        setIsShopLoading(true);
      }

      try {
        const stored = await readStoredMyCoursesFilters();
        if (requestId !== contextRequestIdRef.current) {
          return;
        }

        const preferred: MyCoursesFilterState = {
          studyPlanId: filtersRef.current.studyPlanId ?? stored?.studyPlanId ?? null,
          programSemesterNumber:
            filtersRef.current.programSemesterNumber ?? stored?.programSemesterNumber ?? null,
          shopAcademicSemesterId: filtersRef.current.shopAcademicSemesterId,
          academicSemesterId: filtersRef.current.academicSemesterId ?? stored?.academicSemesterId ?? null,
        };

        const context = await getMyCoursesContext(token, preferred.studyPlanId ?? undefined);
        if (requestId !== contextRequestIdRef.current) {
          return;
        }

        const resolved = resolveMyCoursesFilters(context, preferred);
        setStudyPlans(context.studyPlans);
        setProgramSemesters(context.programSemesters);
        setShopSemesters(context.shopAcademicSemesters ?? []);
        persistFilters(resolved);

        await Promise.all([
          loadProgramCourses(
            mode === 'refresh' ? 'silent' : mode,
            resolved.studyPlanId,
            resolved.programSemesterNumber,
          ),
          loadShopCourses(mode === 'refresh' ? 'silent' : mode, resolved.shopAcademicSemesterId),
        ]);
      } catch (err) {
        if (requestId !== contextRequestIdRef.current) {
          return;
        }
        if (mode !== 'silent') {
          setProgramCourses([]);
          setShopCourses([]);
        }
        setError(loadErrorMessage(err, 'Nie udało się pobrać listy Twoich kursów.'));
        setIsProgramLoading(false);
        setIsShopLoading(false);
      } finally {
        if (requestId === contextRequestIdRef.current) {
          setIsRefreshing(false);
        }
      }
    },
    [canCallStudent, hasStudentAccess, loadProgramCourses, loadShopCourses, persistFilters, token],
  );

  useFocusEffect(
    useCallback(() => {
      if (hasStudentAccess && canCallStudent) {
        void load('silent');
      }
    }, [canCallStudent, hasStudentAccess, load]),
  );

  const handleStudyPlanChange = async (nextPlanId: number) => {
    if (!token) {
      return;
    }

    const requestId = ++contextRequestIdRef.current;
    setIsProgramLoading(true);
    try {
      const context = await getMyCoursesContext(token, nextPlanId);
      if (requestId !== contextRequestIdRef.current) {
        return;
      }

      const resolved = resolveMyCoursesFilters(context, {
        studyPlanId: nextPlanId,
        programSemesterNumber: null,
        shopAcademicSemesterId: filtersRef.current.shopAcademicSemesterId,
        academicSemesterId: filtersRef.current.academicSemesterId,
      });
      setStudyPlans(context.studyPlans);
      setProgramSemesters(context.programSemesters);
      setShopSemesters(context.shopAcademicSemesters ?? []);
      persistFilters(resolved);
      await loadProgramCourses('initial', resolved.studyPlanId, resolved.programSemesterNumber);
    } catch (err) {
      if (requestId !== contextRequestIdRef.current) {
        return;
      }
      setError(loadErrorMessage(err, 'Nie udało się pobrać semestrów planu studiów.'));
    } finally {
      if (requestId === contextRequestIdRef.current) {
        setIsProgramLoading(false);
        setIsRefreshing(false);
      }
    }
  };

  const handleProgramSemesterChange = (nextSemester: number) => {
    const next = { ...filtersRef.current, programSemesterNumber: nextSemester };
    persistFilters(next);
    void loadProgramCourses('initial', next.studyPlanId, nextSemester);
  };

  const handleShopSemesterChange = (nextShopId: number) => {
    const next = { ...filtersRef.current, shopAcademicSemesterId: nextShopId };
    persistFilters(next);
    void loadShopCourses('initial', nextShopId);
  };

  const openDelivery = (courseId: number, deliveryId: number) => {
    router.push(`/my-course/${courseId}/form/${deliveryId}`);
  };

  const goToCatalog = () => {
    router.push('/shop');
  };

  const selectedPlan = studyPlans.find((plan) => plan.id === studyPlanId) ?? studyPlans[0] ?? null;
  const selectedProgramSemester =
    programSemesters.find((semester) => semester.semesterNumber === programSemesterNumber) ??
    programSemesters[0] ??
    null;
  const selectedShopSemester =
    shopSemesters.find((semester) => semester.id === shopSemesterId) ?? shopSemesters[0] ?? null;

  const programCountLabel = isProgramLoading && programCourses.length === 0 ? undefined : formatCourseCount(programCourses.length);
  const shopCountLabel = isShopLoading && shopCourses.length === 0 ? undefined : formatCourseCount(shopCourses.length);

  return (
    <Screen
      title="Moje kursy"
      refreshControl={
        hasStudentAccess && canCallStudent ? (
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
        <LoadingState rows={4} />
      ) : !user ? (
        <>
          <EmptyState
            icon="log-in-outline"
            title="Zaloguj się przez portal"
            description="Po zalogowaniu zobaczysz kursy przypisane do konta studenta."
          />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            {isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj przez portal'}
          </PrimaryButton>
        </>
      ) : !hasStudentAccess ? (
        <>
          <EmptyState
            icon="school-outline"
            title="Tu są kursy studenta"
            description={getStudentAccessDescription(user)}
          />
          <PrimaryButton onPress={goToCatalog}>Przejdź do katalogu</PrimaryButton>
        </>
      ) : !canCallStudent ? (
        <EmptyState
          icon="lock-closed-outline"
          title="Zła strefa konta"
          description="API studenta wymaga aktywnej strefy Student. Przełącz strefę w portalu albo zaloguj się kontem studenckim."
        />
      ) : (
        <>
          {studyPlans.length > 1 ? (
            <FilterChips
              items={studyPlans.map((plan) => ({
                id: plan.id,
                label: plan.displayLabel || plan.name,
              }))}
              selectedId={studyPlanId}
              onSelect={(id) => void handleStudyPlanChange(id)}
            />
          ) : null}

          {error ? <InlineNotice tone="danger" title="Nie można pobrać kursów" description={error} /> : null}

          {hasProgram ? (
            <>
              <SectionHeader title="Kursy programu" actionLabel={programCountLabel} />
              {studyPlans.length === 1 && selectedPlan ? (
                <AppText size="small" tone="muted">
                  {selectedPlan.displayLabel || selectedPlan.name}
                </AppText>
              ) : null}
              {programSemesters.length > 1 ? (
                <SelectField
                  label="Semestr programu"
                  options={programSemesters.map((semester) => ({
                    id: semester.semesterNumber,
                    label: formatProgramSemesterLabel(semester),
                  }))}
                  selectedId={programSemesterNumber}
                  onSelect={handleProgramSemesterChange}
                />
              ) : selectedProgramSemester ? (
                <AppText size="small" tone="muted">
                  {formatProgramSemesterLabel(selectedProgramSemester)}
                </AppText>
              ) : null}

              {isProgramLoading && programCourses.length === 0 ? (
                <LoadingState rows={3} />
              ) : programCourses.length === 0 ? (
                <EmptyState
                  icon="school-outline"
                  title="Brak kursów w tym semestrze"
                  description="Wybierz inny semestr albo plan studiów."
                />
              ) : (
                <View style={styles.list}>
                  {programCourses.map((course) => (
                    <MyCourseFormsItem
                      key={course.enrollmentId || course.courseId}
                      course={course}
                      onPressDelivery={openDelivery}
                    />
                  ))}
                </View>
              )}
            </>
          ) : null}

          {shopSemesters.length > 0 ? (
            <>
              <SectionHeader title="Kursy ze sklepu" actionLabel={shopCountLabel} />
              {shopSemesters.length > 1 ? (
                <SelectField
                  label="Semestr"
                  options={shopSemesters.map((semester) => ({
                    id: semester.id,
                    label: formatAcademicSemesterLabel(semester),
                  }))}
                  selectedId={shopSemesterId}
                  onSelect={handleShopSemesterChange}
                />
              ) : selectedShopSemester ? (
                <AppText size="small" tone="muted">
                  {formatAcademicSemesterLabel(selectedShopSemester)}
                </AppText>
              ) : null}

              {isShopLoading && shopCourses.length === 0 ? (
                <LoadingState rows={3} />
              ) : shopCourses.length === 0 ? (
                hasProgram ? (
                  <AppText tone="secondary">W tym semestrze nie ma kursów ze sklepu.</AppText>
                ) : (
                  <>
                    <EmptyState
                      icon="storefront-outline"
                      title="Brak kursów ze sklepu"
                      description="Zmień semestr albo kup kurs w katalogu."
                    />
                    <PrimaryButton onPress={goToCatalog}>Przejdź do katalogu</PrimaryButton>
                  </>
                )
              ) : (
                <View style={styles.list}>
                  {shopCourses.map((course) => (
                    <MyCourseFormsItem
                      key={`shop-${course.enrollmentId || course.courseId}`}
                      course={course}
                      onPressDelivery={openDelivery}
                    />
                  ))}
                </View>
              )}
            </>
          ) : null}

          {!hasProgram && shopSemesters.length === 0 && !isProgramLoading && !isShopLoading && !error ? (
            <>
              <EmptyState
                icon="school-outline"
                title="Nie masz jeszcze kursów"
                description="Kupione kursy pojawią się tutaj. Możesz też poczekać na przypisanie z uczelni."
              />
              <PrimaryButton onPress={goToCatalog}>Przejdź do katalogu</PrimaryButton>
            </>
          ) : null}

          {!hasProgram && shopSemesters.length === 0 && (isProgramLoading || isShopLoading) ? (
            <LoadingState rows={3} />
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.xl,
  },
});
