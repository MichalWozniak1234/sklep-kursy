import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canViewEnrolledCourses } from '@/auth/profileState';
import { useCart } from '@/cart/CartProvider';
import { courseToCartItem } from '@/cart/cartMapper';
import { getCategories, getPublicCourses } from '@/courses/api';
import { CategoryFilter } from '@/courses/components/CategoryFilter';
import { CourseCard } from '@/courses/components/CourseCard';
import { COURSE_LIST_PAGE_SIZE } from '@/courses/constants';
import { prefetchMediaUrls } from '@/courses/media';
import type { CourseCategory, CourseListItem } from '@/courses/types';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { LoadingState } from '@/design/components/LoadingState';
import { Pagination } from '@/design/components/Pagination';
import { Screen } from '@/design/components/Screen';
import { SearchField } from '@/design/components/SearchField';
import { SectionHeader } from '@/design/components/SectionHeader';
import { colors, spacing } from '@/design/theme';
import { getMyCourses } from '@/my-courses/api';

function catalogErrorMessage(err: unknown, fallback: string) {
  return err instanceof ApiError ? `API zwróciło błąd ${err.status}.` : fallback;
}

export default function ShopScreen() {
  const router = useRouter();
  const listRef = useRef<FlatList<CourseListItem>>(null);
  const { session } = useAuth();
  const { addItem, hasItem, removeItem, totalItems } = useCart();
  const user = session?.user;
  const isStudent = user ? canViewEnrolledCourses(user) : false;

  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [ownedCourseIds, setOwnedCourseIds] = useState<Set<number>>(new Set());
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [promotedOnly, setPromotedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search), 350);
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

  const hasActiveFilters = Boolean(filters.categoryId || filters.promoted || filters.search);

  const loadOwnedCourses = useCallback(async () => {
    if (!session?.token || !isStudent) {
      setOwnedCourseIds(new Set());
      return;
    }

    try {
      const enrolled = await getMyCourses(session.token);
      setOwnedCourseIds(new Set(enrolled.map((item) => item.courseId)));
    } catch {
      setOwnedCourseIds(new Set());
    }
  }, [isStudent, session?.token]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const nextCategories = await getCategories();
        if (!cancelled) {
          setCategories(nextCategories);
        }
      } catch {
        if (!cancelled) {
          setError('Nie udało się pobrać kategorii kursów.');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setIsLoading(true);

    void (async () => {
      try {
        const page = await getPublicCourses({
          ...filters,
          page: currentPage,
          pageSize: COURSE_LIST_PAGE_SIZE,
        });
        if (cancelled) {
          return;
        }
        setCourses(page.items);
        setTotalCount(page.totalCount);
        setTotalPages(Math.max(1, page.totalPages));
        setError(null);
        prefetchMediaUrls(page.items.map((course) => course.imageUrl));
      } catch (err) {
        if (cancelled) {
          return;
        }
        setCourses([]);
        setTotalCount(0);
        setTotalPages(1);
        setError(
          catalogErrorMessage(err, 'Nie udało się pobrać kursów. Sprawdź adres API i połączenie.'),
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentPage, filters]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useFocusEffect(
    useCallback(() => {
      void loadOwnedCourses();
    }, [loadOwnedCourses]),
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const [nextCategories, page] = await Promise.all([
        getCategories(),
        getPublicCourses({
          ...filters,
          page: currentPage,
          pageSize: COURSE_LIST_PAGE_SIZE,
        }),
      ]);
      setCategories(nextCategories);
      setCourses(page.items);
      setTotalCount(page.totalCount);
      setTotalPages(Math.max(1, page.totalPages));
      setError(null);
      prefetchMediaUrls(page.items.map((course) => course.imageUrl));
      await loadOwnedCourses();
    } catch (err) {
      setError(catalogErrorMessage(err, 'Nie udało się odświeżyć katalogu.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const counterLabel = (() => {
    if (isLoading && courses.length === 0) {
      return '...';
    }
    if (totalCount === 0) {
      return '0';
    }
    const startItem = (currentPage - 1) * COURSE_LIST_PAGE_SIZE + 1;
    const endItem = Math.min(currentPage * COURSE_LIST_PAGE_SIZE, totalCount);
    return `${startItem}–${endItem} z ${totalCount}`;
  })();

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    listRef.current?.scrollToOffset({ animated: true, offset: 0 });
  };

  const listHeader = (
    <View style={styles.headerBlock}>
      <SectionHeader title="Katalog" actionLabel={counterLabel} />
      <SearchField placeholder="Szukaj kursu" value={search} onChangeText={setSearch} />
      <CategoryFilter
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelect={setSelectedCategoryId}
        promotedOnly={promotedOnly}
        onPromotedToggle={() => setPromotedOnly((value) => !value)}
      />
      {error ? (
        <InlineNotice tone="danger" title="Nie można pobrać katalogu" description={error} />
      ) : null}
    </View>
  );

  const empty = (
    <EmptyState
      icon="search-outline"
      title="Brak kursów"
      description={
        hasActiveFilters
          ? 'Zmień filtry albo wyszukiwane hasło.'
          : 'W katalogu nie ma teraz dostępnych kursów.'
      }
    />
  );

  const showInitialLoading = isLoading && courses.length === 0;

  return (
    <Screen contentPaddingBottom={spacing.sm} scroll={false} title="Sklep">
      {listHeader}
      <View style={styles.body}>
        {showInitialLoading ? (
          <LoadingState rows={4} />
        ) : courses.length === 0 ? (
          empty
        ) : (
          <FlatList
            ref={listRef}
            data={courses}
            extraData={`${totalItems}-${[...ownedCourseIds].join(',')}-${currentPage}`}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item, index }) => {
              const owned = ownedCourseIds.has(item.id);
              return (
                <CourseCard
                  course={item}
                  imagePriority={index < 3 ? 'high' : 'low'}
                  inCart={hasItem(item.id)}
                  owned={owned}
                  onAddToCart={(course) => addItem(courseToCartItem(course))}
                  onRemoveFromCart={removeItem}
                  onOpenOwned={(id) => router.push(`/my-course/${id}`)}
                  onPress={(id) => router.push(`/course/${id}`)}
                />
              );
            }}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            contentContainerStyle={styles.listContent}
            initialNumToRender={3}
            maxToRenderPerBatch={3}
            windowSize={5}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                colors={[colors.accent]}
                onRefresh={() => void handleRefresh()}
                refreshing={isRefreshing}
                tintColor={colors.accent}
              />
            }
            showsVerticalScrollIndicator={false}
            style={styles.list}
          />
        )}
        <Pagination
          currentPage={currentPage}
          onPageChange={handlePageChange}
          pageSize={COURSE_LIST_PAGE_SIZE}
          totalItems={totalCount}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    flexShrink: 0,
    gap: spacing.md,
  },
  body: {
    flex: 1,
    minHeight: 0,
  },
  list: {
    flex: 1,
    minHeight: 0,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: spacing.sm,
  },
  separator: {
    height: spacing.lg,
  },
});
