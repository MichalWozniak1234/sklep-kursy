import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canViewPersonalSchedule } from '@/auth/profileState';
import { EmptyState } from '@/design/components/EmptyState';
import { IconButton } from '@/design/components/IconButton';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { AppText } from '@/design/components/AppText';
import { colors, spacing } from '@/design/theme';
import { ScheduleCalendar, type ScheduleCalendarHandle } from '@/schedule/components/ScheduleCalendar';
import { getScheduleMeetingRoute } from '@/schedule/meetingRoute';
import { getMyScheduleWeek, type PortalScheduleMeetingItem } from '@/schedule/portalScheduleApi';
import {
  addDays,
  calendarDayUtc,
  formatDayLabel,
  formatTimeRange,
  getMonthGridWeeks,
  startOfWeekUtc,
  toIsoDate,
  utcDateKey,
} from '@/utils/dates';

function meetingDateKey(startAt: string) {
  const date = new Date(startAt);
  if (Number.isNaN(date.getTime())) {
    return startAt.slice(0, 10);
  }
  return utcDateKey(calendarDayUtc(date));
}

function meetingIdentity(item: PortalScheduleMeetingItem) {
  return `${item.sourceKinds.join('-')}-${item.id}`;
}

function allMeetingsFromCache(weekCache: Record<string, PortalScheduleMeetingItem[]>) {
  const seen = new Set<string>();
  const items: PortalScheduleMeetingItem[] = [];
  for (const list of Object.values(weekCache)) {
    if (!list) {
      continue;
    }
    for (const item of list) {
      const key = meetingIdentity(item);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      items.push(item);
    }
  }
  return items;
}

function focusDateForMeetings(meetings: PortalScheduleMeetingItem[], today: Date) {
  const todayKey = utcDateKey(today);
  if (meetings.some((item) => meetingDateKey(item.startAt) === todayKey)) {
    return null;
  }

  const timed = meetings
    .map((item) => ({ item, time: new Date(item.startAt).getTime() }))
    .filter((row) => !Number.isNaN(row.time))
    .sort((a, b) => a.time - b.time);

  if (timed.length === 0) {
    return null;
  }

  const now = today.getTime();
  const next = timed.find((row) => row.time >= now) ?? timed[timed.length - 1];
  return calendarDayUtc(new Date(next.item.startAt));
}

export default function ScheduleScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const canView = user ? canViewPersonalSchedule(user) : false;
  const [selectedDate, setSelectedDate] = useState(() => calendarDayUtc());
  const [monthExpanded, setMonthExpanded] = useState(false);
  const [weekCache, setWeekCache] = useState<Record<string, PortalScheduleMeetingItem[]>>({});
  const calendarRef = useRef<ScheduleCalendarHandle>(null);
  const weekCacheRef = useRef(weekCache);
  const didAutoFocusRef = useRef(false);
  const initialDateKeyRef = useRef(utcDateKey(calendarDayUtc()));
  weekCacheRef.current = weekCache;
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const weekStart = useMemo(() => startOfWeekUtc(selectedDate), [selectedDate]);
  const selectedKey = utcDateKey(selectedDate);
  const selectedWeekKey = utcDateKey(weekStart);

  const monthYearLabel = useMemo(() => {
    const anchor = monthExpanded ? selectedDate : addDays(weekStart, 3);
    const label = new Intl.DateTimeFormat('pl-PL', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(anchor);
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, [monthExpanded, selectedDate, weekStart]);

  const weekKeysToLoad = useMemo(() => {
    const weeks = monthExpanded ? getMonthGridWeeks(selectedDate) : [[weekStart]];
    return weeks.map((week) => utcDateKey(week[0]));
  }, [monthExpanded, selectedDate, weekStart]);

  const allMeetings = useMemo(() => allMeetingsFromCache(weekCache), [weekCache]);

  const daysWithMeetings = useMemo(() => {
    const keys = new Set<string>();
    for (const item of allMeetings) {
      keys.add(meetingDateKey(item.startAt));
    }
    return keys;
  }, [allMeetings]);

  const dayItems = useMemo(
    () =>
      allMeetings
        .filter((item) => meetingDateKey(item.startAt) === selectedKey)
        .sort((left, right) => left.startAt.localeCompare(right.startAt)),
    [allMeetings, selectedKey],
  );

  const load = useCallback(
    async (mode: 'initial' | 'refresh' | 'silent' = 'initial') => {
      if (!session || !canView) {
        setWeekCache({});
        return;
      }

      const cache = weekCacheRef.current;
      const missingKeys = weekKeysToLoad.filter((key) => cache[key] === undefined);
      const keysToFetch = mode === 'refresh' ? weekKeysToLoad : missingKeys;
      const selectedMissing = cache[selectedWeekKey] === undefined;

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else if (mode === 'initial' || (selectedMissing && keysToFetch.length > 0)) {
        setIsLoading(true);
      }
      setError(null);

      if (keysToFetch.length === 0) {
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      try {
        const results = await Promise.all(
          keysToFetch.map(async (key) => {
            const week = await getMyScheduleWeek(session.token, toIsoDate(new Date(`${key}T00:00:00.000Z`)));
            return [key, week.items] as const;
          }),
        );
        setWeekCache((current) => {
          const next = { ...current };
          for (const [key, items] of results) {
            next[key] = items;
          }
          return next;
        });
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać harmonogramu.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [canView, selectedWeekKey, session, weekKeysToLoad],
  );

  useEffect(() => {
    void load('silent');
  }, [load]);

  useEffect(() => {
    if (didAutoFocusRef.current || allMeetings.length === 0) {
      return;
    }
    didAutoFocusRef.current = true;
    if (utcDateKey(selectedDate) !== initialDateKeyRef.current) {
      return;
    }
    const nextDate = focusDateForMeetings(allMeetings, calendarDayUtc());
    if (nextDate && utcDateKey(nextDate) !== utcDateKey(selectedDate)) {
      setSelectedDate(nextDate);
    }
  }, [allMeetings, selectedDate]);

  return (
    <Screen title="Harmonogram" scroll={false}>
      <View style={styles.page}>
        <View style={styles.weekHeader}>
          <View style={styles.weekNav}>
            <IconButton
              accessibilityLabel={monthExpanded ? 'Poprzedni miesiąc' : 'Poprzedni tydzień'}
              name="chevron-back"
              onPress={() => calendarRef.current?.shift(-1)}
            />
            <AppText numberOfLines={1} size="title" weight="bold" variant="display" style={styles.monthYear}>
              {monthYearLabel}
            </AppText>
            <IconButton
              accessibilityLabel={monthExpanded ? 'Następny miesiąc' : 'Następny tydzień'}
              name="chevron-forward"
              onPress={() => calendarRef.current?.shift(1)}
            />
          </View>
          <ScheduleCalendar
            ref={calendarRef}
            daysWithMeetings={daysWithMeetings}
            monthExpanded={monthExpanded}
            selectedDate={selectedDate}
            onExpandedChange={setMonthExpanded}
            onSelectDate={setSelectedDate}
          />
        </View>
        {!isHydrated ? (
          <EmptyState title="Sprawdzam sesję" description="Odczytuję konto." />
        ) : !user ? (
          <>
            <EmptyState
              icon="calendar-outline"
              title="Zaloguj się"
              description="Harmonogram wymaga zalogowanego konta studenta lub pracownika."
            />
            <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
              {isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj przez web'}
            </PrimaryButton>
          </>
        ) : !canView ? (
          <EmptyState
            icon="lock-closed-outline"
            title="Brak dostępu"
            description="Harmonogram jest dostępny dla studenta i pracownika."
          />
        ) : error ? (
          <InlineNotice tone="danger" title="Błąd harmonogramu" description={error} />
        ) : isLoading && weekCache[selectedWeekKey] === undefined ? (
          <LoadingState rows={4} />
        ) : (
          <ScrollView
            automaticallyAdjustContentInsets={false}
            contentContainerStyle={styles.listContent}
            contentInsetAdjustmentBehavior="never"
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                tintColor={colors.accent}
                colors={[colors.accent]}
                onRefresh={() => void load('refresh')}
              />
            }
            showsVerticalScrollIndicator={false}
            style={styles.listScroll}
          >
            <AppText size="small" tone="accent" weight="bold" style={styles.dayLabel}>
              {formatDayLabel(`${selectedKey}T12:00:00`)}
            </AppText>
            {dayItems.length === 0 ? (
              <EmptyState
                icon="sunny-outline"
                title="Brak zajęć w tym dniu"
                description="Dni ze spotkaniem mają kropkę pod numerem."
              />
            ) : (
              <View style={styles.list}>
                {dayItems.map((item) => {
                  const href = getScheduleMeetingRoute(item, user);
                  return (
                    <ListRow
                      key={meetingIdentity(item)}
                      icon="time-outline"
                      title={item.courseTitle}
                      subtitle={`${item.courseDeliveryFormName}${item.roomName ? ` · ${item.roomName}` : ''}`}
                      meta={`${formatTimeRange(item.startAt, item.endAt)}${item.lecturerFullName ? ` · ${item.lecturerFullName}` : ''}`}
                      badge={item.statusLabel}
                      showChevron={Boolean(href)}
                      onPress={href ? () => router.push(href) : undefined}
                    />
                  );
                })}
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    gap: spacing.lg,
  },
  weekHeader: {
    gap: spacing.sm,
  },
  weekNav: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  monthYear: {
    flex: 1,
    textAlign: 'center',
  },
  listScroll: {
    flex: 1,
  },
  listContent: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
  },
  list: {
    gap: spacing.md,
  },
  dayLabel: {
    textTransform: 'capitalize',
  },
});
