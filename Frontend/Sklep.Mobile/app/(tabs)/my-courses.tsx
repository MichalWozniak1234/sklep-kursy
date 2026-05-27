import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canViewEnrolledCourses, getStudentAccessDescription } from '@/auth/profileState';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { SectionHeader } from '@/design/components/SectionHeader';
import { colors, spacing } from '@/design/theme';
import { MyCourseCard } from '@/my-courses/components/MyCourseCard';
import { getMyCourses } from '@/my-courses/api';
import type { MyCourseListItem } from '@/my-courses/types';

export default function MyCoursesScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const [courses, setCourses] = useState<MyCourseListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const user = session?.user;
  const hasStudentAccess = user ? canViewEnrolledCourses(user) : false;
  const courseCountLabel = courses.length === 1 ? '1 kurs' : `${courses.length} kursow`;

  const loadCourses = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !hasStudentAccess) {
        setCourses([]);
        setError(null);
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError(null);

      try {
        const nextCourses = await getMyCourses(session.token);
        setCourses(nextCourses);
      } catch (err) {
        setCourses([]);
        setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac listy Twoich kursow.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [hasStudentAccess, session],
  );

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  useFocusEffect(
    useCallback(() => {
      if (hasStudentAccess) {
        void loadCourses('refresh');
      }
    }, [hasStudentAccess, loadCourses]),
  );

  const handleRefresh = () => {
    void loadCourses('refresh');
  };

  const handleCoursePress = (courseId: number) => {
    router.push(`/course/${courseId}`);
  };

  return (
    <Screen
      title="Moje kursy"
      subtitle="Lista kursow przypisanych do konta studenckiego."
      refreshControl={
        hasStudentAccess ? (
          <RefreshControl refreshing={isRefreshing} tintColor={colors.accent} onRefresh={handleRefresh} />
        ) : undefined
      }
    >
      <SectionHeader
        title="Dostep studenta"
        actionLabel={hasStudentAccess ? (isLoading ? 'Ladowanie' : courseCountLabel) : 'Brak dostepu'}
      />

      {!isHydrated ? (
        <EmptyState title="Sprawdzam sesje" description="Odczytuje konto i role zapisane po logowaniu webowym." />
      ) : !user ? (
        <>
          <EmptyState
            title="Zaloguj sie przez portal"
            description="Po zalogowaniu aplikacja pobierze CurrentUser i dopiero wtedy zdecyduje, czy pokazac widok studenta."
          />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            {isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj przez web'}
          </PrimaryButton>
        </>
      ) : !hasStudentAccess ? (
        <EmptyState title="Brak dostepu do widoku studenta" description={getStudentAccessDescription(user)} />
      ) : error ? (
        <InlineNotice title="Nie mozna pobrac kursow" description={error} />
      ) : isLoading ? (
        <EmptyState title="Ladowanie kursow" description="Pobieram przypisane kursy z portalu." />
      ) : courses.length === 0 ? (
        <>
          <InlineNotice
            title="Konto studenta"
            description="Dostep do widoku studenta jest aktywny, ale API nie zwrocilo jeszcze przypisanych kursow."
          />
          <EmptyState
            title="Brak przypisanych kursow"
            description="Kursy zakupione na koncie Customer pojawia sie tutaj po zalogowaniu osobnym kontem Student."
          />
        </>
      ) : (
        <View style={styles.list}>
          {courses.map((course) => (
            <MyCourseCard key={course.enrollmentId} course={course} onPress={handleCoursePress} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.lg,
  },
});
