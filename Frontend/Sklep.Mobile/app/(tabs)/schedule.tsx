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
import { SelectField } from '@/design/components/SelectField';
import { AppText } from '@/design/components/AppText';
import { colors, spacing } from '@/design/theme';
import { ScheduleCalendar, type ScheduleCalendarHandle } from '@/schedule/components/ScheduleCalendar';
import { getScheduleMeetingRoute } from '@/schedule/meetingRoute';
import {
  loadMyScheduleScope,
  type PortalScheduleMeetingItem,
  type PortalScheduleSemester,
} from '@/schedule/portalScheduleApi';
import {
  addDays,
  calendarDayUtc,
  formatDayLabel,
  formatTimeRange,
  startOfWeekUtc,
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

function semesterLabel(semester: PortalScheduleSemester) {
  const trimmed = semester.name.trim();
  if (trimmed) {
    return trimmed;
  }
  const typeLabel = semester.type === 1 ? 'letni' : 'zimowy';
  return `${typeLabel} ${semester.academicYearStart}/${semester.academicYearEnd}`;
}

export default function ScheduleScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const user = session?.user;
  const canView = user ? canViewPersonalSchedule(user) : false;
  const [selectedDate, setSelectedDate] = useState(() => calendarDayUtc());
  const [monthExpanded, setMonthExpanded] = useState(false);
  const [semesters, setSemesters] = useState<PortalScheduleSemester[]>([]);
  const [semesterId, setSemesterId] = useState<number | null>(null);
  const [meetings, setMeetings] = useState<PortalScheduleMeetingItem[]>([]);
  const calendarRef = useRef<ScheduleCalendarHandle>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const weekStart = useMemo(() => startOfWeekUtc(selectedDate), [selectedDate]);
  const selectedKey = utcDateKey(selectedDate);

  const monthYearLabel = useMemo(() => {
    const anchor = monthExpanded ? selectedDate : addDays(weekStart, 3);
    const label = new Intl.DateTimeFormat('pl-PL', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(anchor);
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, [monthExpanded, selectedDate, weekStart]);

  const daysWithMeetings = useMemo(() => {
    const keys = new Set<string>();
    for (const item of meetings) {
      keys.add(meetingDateKey(item.startAt));
    }
    return keys;
  }, [meetings]);

  const dayItems = useMemo(
    () =>
      meetings
        .filter((item) => meetingDateKey(item.startAt) === selectedKey)
        .sort((left, right) => left.startAt.localeCompare(right.startAt)),
    [meetings, selectedKey],
  );

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial', nextSemesterId?: number | null) => {
      if (!session || !canView) {
        setMeetings([]);
        setSemesters([]);
        return;
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const result = await loadMyScheduleScope(session.token, nextSemesterId ?? semesterId);
        setSemesters(result.semesters);
        setSemesterId(result.semesterId);
        setMeetings(result.items);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać harmonogramu.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [canView, semesterId, session],
  );

  useEffect(() => {
    void load('initial');
    // Initial / session change only — semester changes go through SelectField.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canView, session?.token]);

  return (
    <Screen title="Harmonogram" scroll={false}>
      <View style={styles.page}>
        {canView && semesters.length > 0 ? (
          <SelectField
            label="Semestr akademicki"
            options={semesters.map((semester) => ({
              id: semester.id,
              label: semesterLabel(semester),
            }))}
            selectedId={semesterId}
            onSelect={(id) => {
              setSemesterId(id);
              // Zostaw dzisiejszą datę — pusty tydzień w luce między semestrami jest OK.
              void load('initial', id);
            }}
            placeholder="Wybierz semestr"
          />
        ) : null}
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
        ) : isLoading ? (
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
