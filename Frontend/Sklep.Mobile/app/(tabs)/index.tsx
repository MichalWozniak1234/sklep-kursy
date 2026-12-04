import * as Linking from 'expo-linking';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import {
  canCallLecturerApis,
  canCallStudentApis,
  canManageBuyerProfile,
  canViewEnrolledCourses,
  canViewLecturerCourses,
  canViewPersonalSchedule,
  requiresBuyerProfile,
} from '@/auth/profileState';
import type { CurrentUser } from '@/auth/types';
import { useCart } from '@/cart/CartProvider';
import { courseToCartItem } from '@/cart/cartMapper';
import { env } from '@/config/env';
import { CourseCard } from '@/courses/components/CourseCard';
import { AppText } from '@/design/components/AppText';
import { InlineNotice } from '@/design/components/InlineNotice';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { brand, colors, radii, spacing } from '@/design/theme';
import { HomeCard } from '@/home/components/HomeCard';
import { HomeHero, type HeroStat } from '@/home/components/HomeHero';
import { HomeListRow } from '@/home/components/HomeListRow';
import { HomeSection } from '@/home/components/HomeSection';
import { HomeSkeleton } from '@/home/components/HomeSkeleton';
import { NewsRow } from '@/home/components/NewsRow';
import { NextClassCard } from '@/home/components/NextClassCard';
import { QuickActions, type QuickAction } from '@/home/components/QuickActions';
import {
  formatClockTime,
  formatHeroDate,
  formatMeetingDate,
  formatShortDate,
  greetingFor,
  isDaytime,
  isToday,
} from '@/home/homeFormat';
import { formatDashboardFailures, loadHomeDashboard } from '@/home/loadHomeDashboard';
import { describeTask } from '@/home/taskPresentation';
import { emptyHomeDashboard, type HomeDashboardData } from '@/home/types';
import { markNotificationRead, type PortalNotification } from '@/notifications/api';
import { getNotificationRoute } from '@/notifications/navigation';
import { getScheduleMeetingRoute } from '@/schedule/meetingRoute';
import type { PortalScheduleMeetingItem } from '@/schedule/portalScheduleApi';

/** How long a freshly loaded dashboard is considered good enough on tab focus. */
const SILENT_REFETCH_MS = 60_000;

function greetingName(user: CurrentUser) {
  const name = user.displayName?.trim() || user.userName?.trim() || '';
  const first = name.split(/\s+/)[0];
  return first || null;
}

export default function HomeScreen() {
  const router = useRouter();
  const { isHydrated, isSigningIn, session, signInWithWeb } = useAuth();
  const { addItem, hasItem, removeItem, totalItems } = useCart();
  const user = session?.user;
  const isStudent = user ? canViewEnrolledCourses(user) : false;
  const isBuyer = user ? canManageBuyerProfile(user) : false;
  const isLecturer = user ? canViewLecturerCourses(user) : false;
  const canViewSchedule = user ? canViewPersonalSchedule(user) : false;
  const canLoadStudentData = user ? canCallStudentApis(user) : false;
  const canLoadLecturerData = user ? canCallLecturerApis(user) : false;
  const needsBuyerProfile = user ? requiresBuyerProfile(user) && !user.hasStudentProfile : false;
  const profileUrl = `${env.webUrl}/#buyer-profile`;
  const wantsPromoted = !isStudent && !isLecturer;

  const [data, setData] = useState<HomeDashboardData>(emptyHomeDashboard);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadedAtRef = useRef(0);
  const tokenRef = useRef(session?.token);
  if (tokenRef.current !== session?.token) {
    tokenRef.current = session?.token;
    loadedAtRef.current = 0;
  }

  const load = useCallback(
    async (mode: 'initial' | 'refresh' | 'silent' = 'initial') => {
      if (mode === 'silent' && Date.now() - loadedAtRef.current < SILENT_REFETCH_MS) {
        return;
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else if (mode === 'initial') {
        setIsLoading(true);
      }

      try {
        const result = await loadHomeDashboard({
          token: session?.token,
          isStudent: canLoadStudentData,
          isLecturer: canLoadLecturerData,
          canViewSchedule,
          wantsPromoted,
        });
        setData(result);
        loadedAtRef.current = Date.now();
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [canLoadLecturerData, canLoadStudentData, canViewSchedule, session?.token, wantsPromoted],
  );

  useFocusEffect(
    useCallback(() => {
      void load('silent');
    }, [load]),
  );

  const openMeeting = (meeting: PortalScheduleMeetingItem) => {
    const href = user ? getScheduleMeetingRoute(meeting, user) : null;
    router.push(href ?? '/schedule');
  };

  const openNotification = (item: PortalNotification) => {
    if (session && !item.isRead) {
      setData((current) => ({
        ...current,
        unreadCount: Math.max(0, current.unreadCount - 1),
        notifications: current.notifications.map((row) =>
          row.id === item.id
            ? { ...row, isRead: true, readAtUtc: new Date().toISOString() }
            : row,
        ),
      }));
      void markNotificationRead(session.token, item.id);
    }
    router.push(getNotificationRoute(item, user) ?? '/notifications');
  };

  const failureMessage = formatDashboardFailures(data.failures);
  const hasToday = data.todayMeetings.length > 0;
  const meetings = hasToday ? data.todayMeetings : data.upcomingMeetings;
  const [nextMeeting, ...laterMeetings] = meetings;
  const newsItems = user ? data.news.slice(0, 2) : data.news;
  const showSkeleton =
    !isHydrated || (isLoading && data.news.length === 0 && data.promotedCourses.length === 0);

  const heroStats: HeroStat[] = [];
  if (isStudent) {
    heroStats.push(
      {
        id: 'courses',
        label: 'Kursy',
        value: data.myCoursesCount,
        onPress: () => router.push('/my-courses'),
      },
      {
        id: 'tasks',
        label: 'Zadania',
        value: data.pendingTasksCount,
        onPress: () => router.push('/tasks'),
      },
      {
        id: 'inbox',
        label: 'Powiadomienia',
        value: data.unreadCount,
        onPress: () => router.push('/notifications'),
      },
    );
  } else if (isLecturer) {
    heroStats.push({
      id: 'lecturer',
      label: 'Kursy',
      value: data.lecturerCoursesCount,
      onPress: () => router.push('/lecturer'),
    });
    if (canViewSchedule) {
      heroStats.push({
        id: 'week',
        label: 'W tygodniu',
        value: data.weekMeetingsCount,
        onPress: () => router.push('/schedule'),
      });
    }
    heroStats.push({
      id: 'inbox',
      label: 'Powiadomienia',
      value: data.unreadCount,
      onPress: () => router.push('/notifications'),
    });
  } else if (isBuyer) {
    heroStats.push(
      {
        id: 'cart',
        label: 'W koszyku',
        value: totalItems,
        onPress: () => router.push('/cart'),
      },
      {
        id: 'shop',
        label: 'Katalog',
        value: 'Oferta',
        onPress: () => router.push('/shop'),
      },
    );
  }

  const quickActions: QuickAction[] = [];
  if (isStudent) {
    quickActions.push(
      {
        id: 'announcements',
        icon: 'megaphone-outline',
        label: 'Komunikaty',
        onPress: () => router.push('/announcements'),
      },
      {
        id: 'tests',
        icon: 'flask-outline',
        label: 'Testy',
        onPress: () => router.push('/tests'),
      },
      {
        id: 'grades',
        icon: 'ribbon-outline',
        label: 'Oceny',
        onPress: () => router.push('/grades'),
      },
      {
        id: 'study-plans',
        icon: 'map-outline',
        label: 'Plany studiów',
        onPress: () => router.push('/study-plans'),
      },
    );
  }
  if (isLecturer) {
    quickActions.push(
      {
        id: 'lecturer',
        icon: 'easel-outline',
        label: 'Kursy wykładowcy',
        onPress: () => router.push('/lecturer'),
      },
      {
        id: 'lecturer-tests',
        icon: 'flask-outline',
        label: 'Testy wykładowcy',
        onPress: () => router.push('/lecturer/tests'),
      },
    );
  }
  if (canViewSchedule) {
    quickActions.push({
      id: 'schedule',
      icon: 'calendar-outline',
      label: 'Plan zajęć',
      onPress: () => router.push('/schedule'),
    });
  }
  if (user) {
    quickActions.push({
      id: 'shop',
      icon: 'storefront-outline',
      label: 'Sklep',
      onPress: () => router.push('/shop'),
    });
  }
  if (isBuyer) {
    quickActions.push(
      {
        id: 'cart',
        icon: 'cart-outline',
        label: 'Koszyk',
        onPress: () => router.push('/cart'),
      },
      {
        id: 'buyer-profile',
        icon: 'card-outline',
        label: needsBuyerProfile ? 'Uzupełnij profil' : 'Profil kupującego',
        onPress: () => void Linking.openURL(profileUrl),
      },
    );
  }

  const heroCaption = (() => {
    if (!user) {
      return 'Zaloguj się przez portal, aby zobaczyć swoje zajęcia, zadania i powiadomienia.';
    }
    if (isStudent || isLecturer) {
      return undefined;
    }
    return 'Wybierz kurs z katalogu i wróć tutaj po materiały.';
  })();

  const greeting = user
    ? greetingFor(greetingName(user))
    : { lead: 'Witaj w', name: brand.shortName };

  return (
    <Screen
      title="Start"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          colors={[colors.accent]}
          onRefresh={() => void load('refresh')}
        />
      }
    >
      {showSkeleton ? (
        <HomeSkeleton />
      ) : (
        <>
          <HomeHero
            dateLabel={formatHeroDate()}
            greetingLead={greeting.lead}
            greetingName={greeting.name}
            caption={heroCaption}
            stats={heroStats}
            daytime={isDaytime()}
            footer={
              !user ? (
                <View style={styles.guestActions}>
                  <PrimaryButton disabled={isSigningIn} onPress={signInWithWeb}>
                    {isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj przez portal'}
                  </PrimaryButton>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Przejdź do sklepu"
                    onPress={() => router.push('/shop')}
                    style={({ pressed }) => [styles.guestShop, pressed ? styles.guestShopPressed : null]}
                  >
                    <AppText size="small" weight="bold" style={styles.guestShopLabel}>
                      Przejdź do sklepu
                    </AppText>
                  </Pressable>
                </View>
              ) : undefined
            }
          />

          {failureMessage ? (
            <InlineNotice
              tone="warning"
              title="Nie wszystko się załadowało"
              description={failureMessage}
            />
          ) : null}

          {needsBuyerProfile ? (
            <InlineNotice
              tone="info"
              title="Uzupełnij profil kupującego"
              description="Bez danych do zamówień nie kupisz kursu. Uzupełnisz je w portalu WWW."
            />
          ) : null}

          {quickActions.length > 0 ? (
            <HomeSection title="Skróty" grouped={false}>
              <QuickActions items={quickActions} />
            </HomeSection>
          ) : null}

          {canViewSchedule ? (
            <HomeSection
              title={hasToday ? 'Dziś' : 'Najbliższe zajęcia'}
              count={hasToday ? data.todayMeetingsCount : data.weekMeetingsCount}
              actionLabel="Cały plan"
              onAction={() => router.push('/schedule')}
              isEmpty={!nextMeeting}
              emptyText="W tym tygodniu nie masz już zajęć."
              emptyIcon="calendar-outline"
              grouped={false}
            >
              {nextMeeting ? (
                <NextClassCard meeting={nextMeeting} onPress={() => openMeeting(nextMeeting)} />
              ) : null}
              {laterMeetings.length > 0 ? (
                <HomeCard>
                  {laterMeetings.map((meeting) => (
                    <HomeListRow
                      key={`${meeting.sourceKinds.join('-')}-${meeting.id}`}
                      icon="time-outline"
                      tone="cyan"
                      title={meeting.courseTitle}
                      subtitle={
                        [meeting.courseDeliveryFormName, meeting.roomName]
                          .filter(Boolean)
                          .join(' · ') || undefined
                      }
                      trailing={formatClockTime(meeting.startAt)}
                      trailingMeta={
                        isToday(meeting.startAt) ? undefined : formatMeetingDate(meeting.startAt)
                      }
                      onPress={() => openMeeting(meeting)}
                    />
                  ))}
                </HomeCard>
              ) : null}
            </HomeSection>
          ) : null}

          {isStudent ? (
            <HomeSection
              title="Zadania"
              count={data.pendingTasksCount}
              actionLabel="Wszystkie"
              onAction={() => router.push('/tasks')}
              isEmpty={data.pendingTasks.length === 0}
              emptyText="Nie masz zadań do oddania."
              emptyIcon="checkmark-done-outline"
            >
              {data.pendingTasks.map((task) => {
                const look = describeTask(task);
                return (
                  <HomeListRow
                    key={`${task.courseId}-${task.id}`}
                    icon={look.icon}
                    tone={look.tone}
                    title={task.title}
                    subtitle={task.courseTitle}
                    trailing={look.trailing}
                    trailingMeta={look.trailingMeta}
                    trailingUrgent={look.urgent}
                    onPress={() => router.push(`/my-course/${task.courseId}/task/${task.id}`)}
                  />
                );
              })}
            </HomeSection>
          ) : null}

          {user && (isStudent || isLecturer) ? (
            <HomeSection
              title="Powiadomienia"
              count={data.unreadCount}
              actionLabel="Wszystkie"
              onAction={() => router.push('/notifications')}
              isEmpty={data.notifications.length === 0}
              emptyText="Skrzynka powiadomień jest pusta."
              emptyIcon="notifications-off-outline"
            >
              {data.notifications.map((item) => (
                <HomeListRow
                  key={item.id}
                  icon={item.isRead ? 'mail-open-outline' : 'mail-unread-outline'}
                  tone="navy"
                  title={item.title}
                  subtitle={item.body}
                  trailing={formatShortDate(item.createdAtUtc) ?? undefined}
                  unread={!item.isRead}
                  onPress={() => openNotification(item)}
                />
              ))}
            </HomeSection>
          ) : null}

          {data.promotedCourses.length > 0 ? (
            <HomeSection
              title="Promowane kursy"
              actionLabel="Cały katalog"
              onAction={() => router.push('/shop')}
              grouped={false}
            >
              {data.promotedCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  inCart={hasItem(course.id)}
                  onAddToCart={(item) => addItem(courseToCartItem(item))}
                  onRemoveFromCart={removeItem}
                  onPress={(id) => router.push(`/course/${id}`)}
                />
              ))}
            </HomeSection>
          ) : null}

          <HomeSection
            title="Aktualności"
            actionLabel="Wszystkie"
            onAction={() => router.push('/news')}
            isEmpty={newsItems.length === 0}
            emptyText="Nie opublikowano jeszcze aktualności."
            emptyIcon="newspaper-outline"
          >
            {newsItems.map((item) => (
              <NewsRow
                key={item.id}
                article={item}
                onPress={() => router.push(`/news/${item.id}`)}
              />
            ))}
          </HomeSection>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  guestActions: {
    gap: spacing.sm,
  },
  guestShop: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderColor: 'rgba(255, 255, 255, 0.28)',
    borderRadius: radii.md,
    borderWidth: 1.5,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  guestShopPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  guestShopLabel: {
    color: colors.textOnAccent,
  },
});
