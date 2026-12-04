import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { SecondaryButton } from '@/design/components/SecondaryButton';
import { colors, spacing } from '@/design/theme';
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type PortalNotification,
} from '@/notifications/api';
import { getNotificationRoute } from '@/notifications/navigation';
import { formatDateTime } from '@/utils/dates';

export default function NotificationsScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const [items, setItems] = useState<PortalNotification[]>([]);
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
        setItems((await getMyNotifications(session.token)).items);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać powiadomień.');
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

  const handleOpen = async (item: PortalNotification) => {
    if (session && !item.isRead) {
      try {
        await markNotificationRead(session.token, item.id);
        setItems((current) =>
          current.map((row) =>
            row.id === item.id ? { ...row, isRead: true, readAtUtc: new Date().toISOString() } : row,
          ),
        );
      } catch {
        // ignore transient mark errors
      }
    }
    const href = getNotificationRoute(item, session?.user);
    if (href) {
      router.push(href);
    }
  };

  const handleReadAll = async () => {
    if (!session) return;
    try {
      await markAllNotificationsRead(session.token);
      setItems((current) => current.map((item) => ({ ...item, isRead: true })));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udało się oznaczyć jako przeczytane.');
    }
  };

  return (
    <Screen
      title="Powiadomienia"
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
          <EmptyState icon="notifications-outline" title="Zaloguj się" description="Powiadomienia wymagają sesji." />
          <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
            Zaloguj przez web
          </PrimaryButton>
        </>
      ) : (
        <>
          {items.some((item) => !item.isRead) ? (
            <SecondaryButton onPress={() => void handleReadAll()}>Oznacz wszystkie jako przeczytane</SecondaryButton>
          ) : null}
          {error ? <InlineNotice tone="danger" title="Błąd" description={error} /> : null}
          {isLoading ? (
            <LoadingState />
          ) : items.length === 0 ? (
            <EmptyState icon="notifications-outline" title="Brak powiadomień" description="Skrzynka jest pusta." />
          ) : (
            <View style={styles.list}>
              {items.map((item) => (
                <ListRow
                  key={item.id}
                  icon={item.isRead ? 'mail-open-outline' : 'mail-unread-outline'}
                  title={item.title}
                  subtitle={item.body}
                  meta={formatDateTime(item.createdAtUtc) ?? undefined}
                  badge={item.isRead ? 'Przeczytane' : 'Nowe'}
                  badgeTone={item.isRead ? 'neutral' : 'accent'}
                  onPress={() => void handleOpen(item)}
                />
              ))}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
});
