import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { getMyAnnouncements, type PortalUserAnnouncement } from '@/announcements/api';
import { useAuth } from '@/auth/AuthProvider';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { colors, spacing } from '@/design/theme';
import { formatDateTime } from '@/utils/dates';

export default function AnnouncementsScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const [items, setItems] = useState<PortalUserAnnouncement[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session) {
        setItems([]);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const result = await getMyAnnouncements(session.token, { page: 1, pageSize: 20 });
        setItems(result.items);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać komunikatów.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [session],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen
      title="Komunikaty"
      refreshControl={
        session ? (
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
      ) : !session ? (
        <>
          <EmptyState
            icon="megaphone-outline"
            title="Zaloguj się"
            description="Komunikaty są widoczne po zalogowaniu przez portal."
          />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            {isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj przez web'}
          </PrimaryButton>
        </>
      ) : error ? (
        <InlineNotice tone="danger" title="Błąd" description={error} />
      ) : isLoading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <EmptyState icon="megaphone-outline" title="Brak komunikatów" description="Nie masz jeszcze żadnych komunikatów." />
      ) : (
        <View style={styles.list}>
          {items.map((item) => (
            <ListRow
              key={item.id}
              icon="megaphone-outline"
              title={item.title}
              subtitle={item.authorName}
              meta={formatDateTime(item.publishedAtUtc) ?? undefined}
              badge={item.isRead ? undefined : 'Nowe'}
              badgeTone="accent"
              onPress={() => router.push(`/announcements/${item.id}`)}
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
