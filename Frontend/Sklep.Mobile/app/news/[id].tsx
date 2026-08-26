import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { resolveMediaUrl } from '@/courses/media';
import { toPlainText } from '@/courses/richText';
import { InlineNotice } from '@/design/components/InlineNotice';
import { LoadingState } from '@/design/components/LoadingState';
import { RemoteImage } from '@/design/components/RemoteImage';
import { Screen } from '@/design/components/Screen';
import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getPublishedNewsArticle, type PortalPublishedNewsArticle } from '@/news/api';
import { formatDateTime } from '@/utils/dates';

export default function NewsDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Number(params.id);
  const [article, setArticle] = useState<PortalPublishedNewsArticle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!Number.isInteger(id)) {
        setError('Nieprawidlowy identyfikator.');
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        setArticle(await getPublishedNewsArticle(id));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac artykulu.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [id],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const imageUrl = resolveMediaUrl(article?.imageUrl ?? null);

  return (
    <Screen
      title={article?.title ?? 'Aktualnosc'}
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
        <LoadingState rows={3} />
      ) : error || !article ? (
        <InlineNotice tone="danger" title="Blad" description={error ?? undefined} />
      ) : (
        <View style={styles.card}>
          {imageUrl ? <RemoteImage priority="high" style={styles.image} uri={imageUrl} /> : null}
          <AppText size="small" tone="muted">
            {formatDateTime(article.publishedAtUtc)}
          </AppText>
          {article.summary ? <AppText weight="semibold">{article.summary}</AppText> : null}
          <AppText tone="secondary">{toPlainText(article.body) || 'Brak tresci.'}</AppText>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.md,
    overflow: 'hidden',
    padding: spacing.lg,
    ...shadows.soft,
  },
  image: {
    borderRadius: radii.md,
    height: 180,
    width: '100%',
  },
});
