import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canManageBuyerProfile, canViewEnrolledCourses } from '@/auth/profileState';
import { CategoryFilter } from '@/courses/components/CategoryFilter';
import { CourseCard } from '@/courses/components/CourseCard';
import { CourseFiltersBar } from '@/courses/components/CourseFiltersBar';
import { getCategories, getPublicCourses } from '@/courses/api';
import type { CourseCategory, CourseListItem } from '@/courses/types';
import { Screen } from '@/design/components/Screen';
import { SectionHeader } from '@/design/components/SectionHeader';
import { AppText } from '@/design/components/AppText';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { colors, spacing } from '@/design/theme';

export default function CoursesScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const user = session?.user;
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [promotedOnly, setPromotedOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search);
    }, 350);

    return () => clearTimeout(timeout);
  }, [search]);

  const filters = useMemo(
    () => ({
      categoryId: selectedCategoryId,
      promoted: promotedOnly || undefined,
      search: debouncedSearch.trim() || undefined,
    }),
    [debouncedSearch, promotedOnly, selectedCategoryId],
  );

  const loadCourses = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError(null);

      try {
        const nextCourses = await getPublicCourses(filters);
        setCourses(nextCourses);
      } catch (err) {
        const message =
          err instanceof ApiError
            ? `API zwrocilo blad ${err.status}.`
            : 'Nie udalo sie pobrac kursow. Sprawdz adres API i polaczenie.';
        setError(message);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [filters],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const nextCategories = await getCategories();
        if (!cancelled) {
          setCategories(nextCategories);
        }
      } catch {
        if (!cancelled) {
          setError('Nie udalo sie pobrac kategorii kursow.');
        }
      }
    }

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const [nextCategories, nextCourses] = await Promise.all([
        getCategories(),
        getPublicCourses(filters),
      ]);

      setCategories(nextCategories);
      setCourses(nextCourses);
      setError(null);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `API zwrocilo blad ${err.status}.`
          : 'Nie udalo sie odswiezyc katalogu.';
      setError(message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleCoursePress = (courseId: number) => {
    router.push(`/course/${courseId}`);
  };

  const catalogNotice = (() => {
    if (!user) {
      return 'Przegladasz publiczna oferte. Po logowaniu aplikacja dobierze widok z roli zwroconej przez portal.';
    }

    if (canViewEnrolledCourses(user)) {
      return 'Jestes na koncie studenta. Publiczny katalog nadal dziala, a kursy przypisane sa w zakladce Moje kursy.';
    }

    if (canManageBuyerProfile(user)) {
      return 'Jestes na koncie kupujacego. Mozesz korzystac z katalogu i natywnego koszyka.';
    }

    return 'To konto nie ma roli Customer ani Student, wiec aplikacja pokazuje tylko publiczny katalog.';
  })();

  return (
    <Screen
      title="Kursy"
      subtitle={catalogNotice}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          onRefresh={() => void handleRefresh()}
        />
      }
    >
      <SectionHeader title="Katalog" actionLabel={isLoading ? 'Ladowanie' : `${courses.length} kursow`} />
      <CourseFiltersBar
        search={search}
        promotedOnly={promotedOnly}
        onSearchChange={setSearch}
        onPromotedToggle={() => setPromotedOnly((value) => !value)}
      />
      <CategoryFilter
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelect={setSelectedCategoryId}
      />

      {error ? <InlineNotice title="Nie mozna pobrac katalogu" description={error} /> : null}

      {isLoading ? (
        <EmptyState title="Ladowanie kursow" description="Pobieram publiczny katalog z portalu." />
      ) : courses.length === 0 ? (
        <EmptyState
          title="Brak kursow"
          description="Zmien filtry albo wyszukiwane haslo, zeby zobaczyc wiecej pozycji."
        />
      ) : (
        <View style={styles.list}>
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} onPress={handleCoursePress} />
          ))}
        </View>
      )}

      <AppText tone="muted" size="small">Widoki po zalogowaniu sa ustawiane na podstawie CurrentUser z portalu.</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.lg,
  },
});
