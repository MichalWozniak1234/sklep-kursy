import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { colors, spacing } from '@/design/theme';
import { getPublishedNews, type PortalPublishedNewsArticle } from '@/news/api';
import { formatDateTime } from '@/utils/dates';

export default function NewsListScreen() {
  const router = useRouter();
  const [items, setItems] = useState<PortalPublishedNewsArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (mode: 'initial' | 'refresh' = 'initial') => {
    if (mode === 'refresh') setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);
    try {
      setItems(await getPublishedNews());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac aktualnosci.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen
      title="Aktualnosci"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          colors={[colors.accent]}
          onRefresh={() => void load('refresh')}
        />
      }
    >
      {error ? <InlineNotice tone="danger" title="Blad" description={error} /> : null}
      {isLoading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <EmptyState icon="newspaper-outline" title="Brak aktualnosci" description="Nie opublikowano jeszcze newsow." />
      ) : (
        <View style={styles.list}>
          {items.map((item) => (
            <ListRow
              key={item.id}
              icon="newspaper-outline"
              title={item.title}
              subtitle={item.summary || undefined}
              meta={formatDateTime(item.publishedAtUtc) ?? undefined}
              badge={item.isFeatured ? 'Wyroznione' : undefined}
              badgeTone="accent"
              onPress={() => router.push(`/news/${item.id}`)}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
});
