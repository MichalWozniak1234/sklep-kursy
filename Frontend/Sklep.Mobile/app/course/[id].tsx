import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useCart } from '@/cart/CartProvider';
import { courseToCartItem } from '@/cart/cartMapper';
import { getPublicCourseById } from '@/courses/api';
import { formatDate, formatDuration, formatPrice } from '@/courses/formatters';
import { resolveMediaUrl } from '@/courses/media';
import { toPlainText } from '@/courses/richText';
import type { CourseDetail } from '@/courses/types';
import { AppText } from '@/design/components/AppText';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { colors, radii, spacing } from '@/design/theme';

export default function CourseDetailScreen() {
  const router = useRouter();
  const { addItem, hasItem } = useCart();
  const params = useLocalSearchParams<{ id: string }>();
  const courseId = Number(params.id);
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCourse = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!Number.isInteger(courseId)) {
        setError('Nieprawidlowy identyfikator kursu.');
        setIsLoading(false);
        return;
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError(null);

      try {
        const data = await getPublicCourseById(courseId);
        setCourse(data);
      } catch (err) {
        const message =
          err instanceof ApiError && err.status === 404
            ? 'Ten kurs nie istnieje albo nie jest aktualnie dostepny.'
            : 'Nie udalo sie pobrac szczegolow kursu.';
        setCourse(null);
        setError(message);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId],
  );

  useEffect(() => {
    void loadCourse();
  }, [loadCourse]);

  const detail = useMemo(() => {
    if (!course) {
      return null;
    }

    return {
      description: toPlainText(course.description),
      duration: formatDuration(course.durationMinutes),
      endDate: formatDate(course.endDate),
      imageUrl: resolveMediaUrl(course.imageUrl),
      startDate: formatDate(course.startDate),
    };
  }, [course]);

  const isInCart = course ? hasItem(course.id) : false;

  const handleAddToCart = () => {
    if (!course) {
      return;
    }

    addItem(courseToCartItem(course));
    router.push('/cart');
  };

  return (
    <Screen
      title="Szczegoly kursu"
      subtitle="Publiczny widok kursu z portalu."
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          onRefresh={() => void loadCourse('refresh')}
        />
      }
    >
      <Pressable onPress={() => router.back()} style={styles.backButton}>
        <Ionicons color={colors.accent} name="arrow-back" size={18} />
        <AppText tone="accent" weight="bold">
          Wroc
        </AppText>
      </Pressable>

      {isLoading ? (
        <EmptyState title="Ladowanie kursu" description="Pobieram szczegoly kursu z portalu." />
      ) : error || !course || !detail ? (
        <InlineNotice title="Kurs niedostepny" description={error ?? undefined} />
      ) : (
        <>
          <View style={styles.hero}>
            <View style={styles.media}>
              {detail.imageUrl ? (
                <Image source={{ uri: detail.imageUrl }} style={styles.image} />
              ) : (
                <View style={styles.placeholder}>
                  <Ionicons color={colors.textSecondary} name="book-outline" size={40} />
                </View>
              )}
            </View>

            <View style={styles.heroContent}>
              <View style={styles.badges}>
                {course.isPromoted ? (
                  <View style={styles.promotedBadge}>
                    <Ionicons color={colors.background} name="star" size={13} />
                    <AppText size="small" weight="bold" style={styles.promotedText}>
                      Promowany
                    </AppText>
                  </View>
                ) : null}
                <View style={styles.categoryBadge}>
                  <AppText size="small" tone="secondary" weight="bold">
                    {course.categoryName}
                  </AppText>
                </View>
              </View>

              <AppText size="headline" weight="bold">
                {course.title}
              </AppText>

              <View style={styles.metaGrid}>
                {detail.duration ? <MetaItem icon="time-outline" label={detail.duration} /> : null}
                {course.statusLabel ? <MetaItem icon="checkmark-circle-outline" label={course.statusLabel} /> : null}
                {detail.startDate && detail.endDate ? (
                  <MetaItem icon="calendar-outline" label={`${detail.startDate} - ${detail.endDate}`} />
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
                <PrimaryButton disabled={isInCart} onPress={handleAddToCart}>
                  {isInCart ? 'Juz w koszyku' : 'Dodaj do koszyka'}
                </PrimaryButton>
              </View>
            </View>
          </View>

          <View style={styles.features}>
            <Feature enabled={course.isCertified} label="Certyfikat" />
            <Feature enabled={course.isTranscriptAvailable} label="Transkrypcja" />
            <Feature enabled={course.isSubsidized} label="Dofinansowanie" />
          </View>

          <View style={styles.descriptionBox}>
            <AppText size="title" weight="bold">
              Opis
            </AppText>
            <AppText tone={detail.description ? 'secondary' : 'muted'}>
              {detail.description || 'Brak opisu kursu.'}
            </AppText>
          </View>
        </>
      )}
    </Screen>
  );
}

type MetaItemProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
};

function MetaItem({ icon, label }: MetaItemProps) {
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
        color={enabled ? colors.accent : colors.textMuted}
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
  backButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  hero: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  media: {
    aspectRatio: 16 / 9,
    backgroundColor: colors.surfaceRaised,
  },
  image: {
    height: '100%',
    width: '100%',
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
  categoryBadge: {
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  promotedBadge: {
    alignItems: 'center',
    backgroundColor: colors.warning,
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  promotedText: {
    color: colors.background,
  },
  metaGrid: {
    gap: spacing.sm,
  },
  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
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
  descriptionBox: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
  },
});
