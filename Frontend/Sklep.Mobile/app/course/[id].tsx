import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canViewEnrolledCourses } from '@/auth/profileState';
import { useCart } from '@/cart/CartProvider';
import { courseToCartItem } from '@/cart/cartMapper';
import { getPublicCourseById, getPublicCourseSchedule } from '@/courses/api';
import { formatDate, formatDuration, formatPrice } from '@/courses/formatters';
import { resolveMediaUrl } from '@/courses/media';
import { toPlainText } from '@/courses/richText';
import type { CourseDetail, PublicCourseScheduleItem } from '@/courses/types';
import { Badge } from '@/design/components/Badge';
import { AppText } from '@/design/components/AppText';
import { InlineNotice } from '@/design/components/InlineNotice';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { RemoteImage } from '@/design/components/RemoteImage';
import { SecondaryButton } from '@/design/components/SecondaryButton';
import { Screen } from '@/design/components/Screen';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getMyCourses } from '@/my-courses/api';
import { formatDayLabel, formatTimeRange } from '@/utils/dates';

function localDateKey(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 10);
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function groupSchedule(meetings: PublicCourseScheduleItem[]) {
  const groups = new Map<string, PublicCourseScheduleItem[]>();

  for (const meeting of meetings) {
    const key = localDateKey(meeting.startAt);
    const group = groups.get(key);
    if (group) {
      group.push(meeting);
    } else {
      groups.set(key, [meeting]);
    }
  }

  return Array.from(groups.entries()).map(([key, items]) => ({
    key,
    label: formatDayLabel(items[0]?.startAt ?? key),
    items,
  }));
}

export default function CourseDetailScreen() {
  const router = useRouter();
  const { addItem, hasItem, removeItem } = useCart();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string }>();
  const courseId = Number(params.id);
  const isStudent = session?.user ? canViewEnrolledCourses(session.user) : false;
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [schedule, setSchedule] = useState<PublicCourseScheduleItem[]>([]);
  const [owned, setOwned] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  const loadCourse = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!Number.isInteger(courseId)) {
        setError('Nieprawidłowy identyfikator kursu.');
        setIsLoading(false);
        return;
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError(null);
      setScheduleError(null);
      setScheduleLoading(true);

      const [courseResult, scheduleResult, ownedResult] = await Promise.allSettled([
        getPublicCourseById(courseId),
        getPublicCourseSchedule(courseId),
        session?.token && isStudent
          ? getMyCourses(session.token)
          : Promise.resolve([] as { courseId: number }[]),
      ]);

      if (courseResult.status === 'fulfilled') {
        setCourse(courseResult.value);
      } else {
        setCourse(null);
        const err = courseResult.reason;
        setError(
          err instanceof ApiError && err.status === 404
            ? 'Ten kurs nie istnieje albo nie jest aktualnie dostępny.'
            : 'Nie udało się pobrać szczegółów kursu.',
        );
      }

      if (scheduleResult.status === 'fulfilled') {
        setSchedule(scheduleResult.value);
        setScheduleError(null);
      } else {
        setSchedule([]);
        setScheduleError('Nie udało się pobrać harmonogramu kursu.');
      }

      if (ownedResult.status === 'fulfilled') {
        setOwned(ownedResult.value.some((item) => item.courseId === courseId));
      } else {
        setOwned(false);
      }

      setScheduleLoading(false);
      setIsLoading(false);
      setIsRefreshing(false);
    },
    [courseId, isStudent, session?.token],
  );

  useEffect(() => {
    void loadCourse();
  }, [loadCourse]);

  const detail = useMemo(() => {
    if (!course) {
      return null;
    }

    const enrollmentStart = formatDate(course.enrollmentStartAt);
    const enrollmentEnd = formatDate(course.enrollmentEndAt);
    const enrollmentLabel =
      enrollmentStart && enrollmentEnd
        ? `${enrollmentStart} – ${enrollmentEnd}`
        : enrollmentStart || enrollmentEnd;

    return {
      description: toPlainText(course.description),
      duration: formatDuration(course.durationMinutes),
      endDate: formatDate(course.endDate),
      enrollmentLabel,
      imageUrl: resolveMediaUrl(course.imageUrl),
      startDate: formatDate(course.startDate),
    };
  }, [course]);

  const scheduleGroups = useMemo(() => groupSchedule(schedule), [schedule]);
  const isInCart = course ? hasItem(course.id) : false;

  return (
    <Screen
      title="Szczegóły kursu"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          colors={[colors.accent]}
          onRefresh={() => void loadCourse('refresh')}
        />
      }
    >
      {isLoading ? (
        <LoadingState rows={3} />
      ) : error || !course || !detail ? (
        <InlineNotice tone="danger" title="Kurs niedostępny" description={error ?? undefined} />
      ) : (
        <>
          <View style={styles.hero}>
            <View style={styles.media}>
              <View style={styles.placeholder}>
                <Ionicons color={colors.accentAlt} name="book-outline" size={40} />
              </View>
              {detail.imageUrl ? (
                <RemoteImage priority="high" style={styles.image} uri={detail.imageUrl} />
              ) : null}
            </View>

            <View style={styles.heroContent}>
              <View style={styles.badges}>
                {course.isPromoted ? <Badge label="Promowany" tone="accent" /> : null}
                {owned ? <Badge label="Kupiony" tone="info" /> : null}
                <Badge label={course.categoryName} />
              </View>

              <AppText size="headline" weight="bold" variant="display">
                {course.title}
              </AppText>

              <View style={styles.metaGrid}>
                {detail.duration ? <MetaItem icon="time-outline" label={detail.duration} /> : null}
                {course.statusLabel ? (
                  <MetaItem icon="checkmark-circle-outline" label={course.statusLabel} />
                ) : null}
                {detail.startDate && detail.endDate ? (
                  <MetaItem
                    icon="calendar-outline"
                    label={`${detail.startDate} – ${detail.endDate}`}
                  />
                ) : null}
                {detail.enrollmentLabel ? (
                  <MetaItem icon="pencil-outline" label={`Nabór: ${detail.enrollmentLabel}`} />
                ) : null}
              </View>

              <View style={styles.purchaseBox}>
                <View>
                  <AppText size="small" tone="muted">
                    Cena
                  </AppText>
                  <AppText size="title" tone="accent" weight="bold">
                    {formatPrice(course.price)}
                  </AppText>
                </View>
                {owned ? (
                  <PrimaryButton onPress={() => router.push(`/my-course/${course.id}`)}>
                    Otwórz kurs
                  </PrimaryButton>
                ) : isInCart ? (
                  <SecondaryButton
                    iconRight="close-circle"
                    tone="danger"
                    onPress={() => removeItem(course.id)}
                  >
                    Już w koszyku
                  </SecondaryButton>
                ) : (
                  <PrimaryButton onPress={() => addItem(courseToCartItem(course))}>
                    Dodaj do koszyka
                  </PrimaryButton>
                )}
              </View>
            </View>
          </View>

          <View style={styles.features}>
            <Feature enabled={course.isCertified} label="Certyfikat" />
            <Feature enabled={course.isTranscriptAvailable} label="Transkrypcja" />
            <Feature enabled={course.isSubsidized} label="Dofinansowanie" />
          </View>

          <View style={styles.sectionBox}>
            <AppText size="title" weight="bold" variant="display">
              Opis
            </AppText>
            <AppText tone={detail.description ? 'secondary' : 'muted'}>
              {detail.description || 'Brak opisu kursu.'}
            </AppText>
          </View>

          <View style={styles.sectionBox}>
            <AppText size="title" weight="bold" variant="display">
              Harmonogram
            </AppText>
            {scheduleLoading ? (
              <LoadingState rows={2} />
            ) : scheduleError ? (
              <InlineNotice tone="danger" title="Harmonogram niedostępny" description={scheduleError} />
            ) : scheduleGroups.length === 0 ? (
              <AppText tone="muted">Harmonogram nie został jeszcze opublikowany.</AppText>
            ) : (
              <View style={styles.scheduleList}>
                {scheduleGroups.map((group) => (
                  <View key={group.key} style={styles.scheduleDay}>
                    <AppText size="small" weight="bold">
                      {group.label}
                    </AppText>
                    {group.items.map((meeting) => {
                      const subtitle = [meeting.formName, meeting.roomName, meeting.lecturerFullName]
                        .filter(Boolean)
                        .join(' · ');
                      return (
                        <View key={meeting.id} style={styles.meetingRow}>
                          <View style={styles.meetingText}>
                            <AppText weight="semibold">
                              {formatTimeRange(meeting.startAt, meeting.endAt)}
                            </AppText>
                            {meeting.topic ? (
                              <AppText size="small" tone="secondary">
                                {meeting.topic}
                              </AppText>
                            ) : null}
                            {subtitle ? (
                              <AppText size="small" tone="muted">
                                {subtitle}
                              </AppText>
                            ) : null}
                          </View>
                          {meeting.statusLabel ? (
                            <Badge label={meeting.statusLabel} tone="neutral" />
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>
            )}
          </View>
        </>
      )}
    </Screen>
  );
}

function MetaItem({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={styles.metaItem}>
      <Ionicons color={colors.textMuted} name={icon} size={16} />
      <AppText size="small" tone="secondary">
        {label}
      </AppText>
    </View>
  );
}

function Feature({ enabled, label }: { enabled: boolean; label: string }) {
  return (
    <View style={styles.feature}>
      <Ionicons
        color={enabled ? colors.accentAlt : colors.textMuted}
        name={enabled ? 'checkmark-circle' : 'close-circle-outline'}
        size={18}
      />
      <AppText size="small" tone={enabled ? 'primary' : 'muted'} weight="bold">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
    ...shadows.card,
  },
  media: {
    aspectRatio: 16 / 9,
    backgroundColor: colors.surfaceRaised,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  placeholder: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  heroContent: {
    gap: spacing.lg,
    padding: spacing.lg,
  },
  badges: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaGrid: {
    gap: spacing.sm,
  },
  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.sm,
  },
  purchaseBox: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    gap: spacing.lg,
    paddingTop: spacing.lg,
  },
  features: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  feature: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  sectionBox: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
    ...shadows.soft,
  },
  scheduleList: {
    gap: spacing.lg,
  },
  scheduleDay: {
    gap: spacing.sm,
  },
  meetingRow: {
    alignItems: 'flex-start',
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  meetingText: {
    flex: 1,
    gap: spacing.xs,
  },
});
