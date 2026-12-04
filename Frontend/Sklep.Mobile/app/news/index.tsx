import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { colors, spacing } from '@/design/theme';
import {
  getPublishedNews,
  PUBLISHED_NEWS_PAGE_SIZE,
  type PortalPublishedNewsArticle,
} from '@/news/api';
import { formatDateTime } from '@/utils/dates';

export default function NewsListScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const [items, setItems] = useState<PortalPublishedNewsArticle[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadingMoreRef = useRef(false);
  const pageRef = useRef(1);
  const totalPagesRef = useRef(0);

  pageRef.current = page;
  totalPagesRef.current = totalPages;

  const hasMore = totalPages > 0 && page < totalPages;

  const loadPage = useCallback(
    async (nextPage: number, mode: 'initial' | 'refresh' | 'more') => {
      if (!session?.token) {
        setItems([]);
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
        return;
      }

      if (mode === 'more') {
        if (loadingMoreRef.current || nextPage > totalPagesRef.current) {
          return;
        }
        loadingMoreRef.current = true;
        setIsLoadingMore(true);
      } else if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError(null);

      try {
        const result = await getPublishedNews(session.token, {
          page: nextPage,
          pageSize: PUBLISHED_NEWS_PAGE_SIZE,
        });

        setItems((current) => {
          if (mode === 'more') {
            const seen = new Set(current.map((item) => item.id));
            return [...current, ...result.items.filter((item) => !seen.has(item.id))];
          }
          return result.items;
        });
        setPage(result.page);
        setTotalPages(result.totalPages);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać aktualności.');
      } finally {
        loadingMoreRef.current = false;
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [session?.token],
  );

  useEffect(() => {
    void loadPage(1, 'initial');
  }, [loadPage]);

  const handleEndReached = useCallback(() => {
    if (!hasMore || loadingMoreRef.current) {
      return;
    }
    void loadPage(pageRef.current + 1, 'more');
  }, [hasMore, loadPage]);

  return (
    <Screen
      title="Aktualności"
      scroll={false}
      contentPaddingBottom={spacing.sm}
    >
      {!isHydrated ? (
        <EmptyState title="Sprawdzam sesję" description="Odczytuję konto." />
      ) : !session ? (
        <>
          <EmptyState
            icon="newspaper-outline"
            title="Zaloguj się"
            description="Aktualności wymagają zalogowanego konta."
          />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            {isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj przez web'}
          </PrimaryButton>
        </>
      ) : (
        <View style={styles.body}>
          {error && items.length === 0 ? (
            <InlineNotice tone="danger" title="Błąd" description={error} />
          ) : null}
          {isLoading && items.length === 0 ? (
            <LoadingState />
          ) : items.length === 0 ? (
            <EmptyState
              icon="newspaper-outline"
              title="Brak aktualności"
              description="Nie opublikowano jeszcze newsów."
            />
          ) : (
            <FlatList
              data={items}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <ListRow
                  icon="newspaper-outline"
                  title={item.title}
                  subtitle={item.summary || undefined}
                  meta={formatDateTime(item.publishedAtUtc) ?? undefined}
                  badge={item.isFeatured ? 'Wyróżnione' : undefined}
                  badgeTone="accent"
                  onPress={() => router.push(`/news/${item.id}`)}
                />
              )}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              contentContainerStyle={styles.listContent}
              onEndReached={handleEndReached}
              onEndReachedThreshold={0.4}
              refreshControl={
                <RefreshControl
                  refreshing={isRefreshing}
                  tintColor={colors.accent}
                  colors={[colors.accent]}
                  onRefresh={() => void loadPage(1, 'refresh')}
                />
              }
              ListFooterComponent={
                isLoadingMore ? (
                  <View style={styles.footer}>
                    <ActivityIndicator color={colors.accent} />
                  </View>
                ) : error && items.length > 0 ? (
                  <InlineNotice tone="danger" title="Błąd" description={error} />
                ) : undefined
              }
              showsVerticalScrollIndicator={false}
              style={styles.list}
            />
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  separator: {
    height: spacing.md,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
});
