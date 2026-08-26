import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import {
  getMyAnnouncements,
  markAnnouncementRead,
  type PortalUserAnnouncement,
} from '@/announcements/api';
import { useAuth } from '@/auth/AuthProvider';
import { toPlainText } from '@/courses/richText';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { formatDateTime } from '@/utils/dates';

export default function AnnouncementDetailScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string }>();
  const announcementId = Number(params.id);
  const [item, setItem] = useState<PortalUserAnnouncement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !Number.isInteger(announcementId)) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const items = await getMyAnnouncements(session.token);
        const found = items.find((entry) => entry.id === announcementId) ?? null;
        setItem(found);
        if (found && !found.isRead) {
          await markAnnouncementRead(session.token, found.id);
          setItem({ ...found, isRead: true, readAtUtc: new Date().toISOString() });
        }
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać komunikatu.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [announcementId, session],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen
      title={item?.title ?? 'Komunikat'}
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
        <LoadingState />
      ) : error ? (
        <InlineNotice tone="danger" title="Błąd" description={error} />
      ) : !item ? (
        <EmptyState title="Nie znaleziono" description="Ten komunikat nie jest dostępny na Twoim koncie." />
      ) : (
        <View style={styles.card}>
          {item.authorName ? (
            <AppText size="small" tone="muted">
              {item.authorName}
              {item.publishedAtUtc ? ` · ${formatDateTime(item.publishedAtUtc)}` : ''}
            </AppText>
          ) : null}
          <AppText tone="secondary">{toPlainText(item.body) || 'Brak treści.'}</AppText>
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
    padding: spacing.lg,
    ...shadows.soft,
  },
});
