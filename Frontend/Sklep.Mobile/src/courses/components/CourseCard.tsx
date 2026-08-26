import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Badge } from '@/design/components/Badge';
import { AppText } from '@/design/components/AppText';
import { RemoteImage } from '@/design/components/RemoteImage';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { formatDuration, formatPrice } from '@/courses/formatters';
import { resolveMediaUrl } from '@/courses/media';
import type { CourseListItem } from '@/courses/types';

type CourseCardProps = {
  course: CourseListItem;
  onPress: (courseId: number) => void;
  onAddToCart?: (course: CourseListItem) => void;
  onRemoveFromCart?: (courseId: number) => void;
  onOpenOwned?: (courseId: number) => void;
  inCart?: boolean;
  owned?: boolean;
  imagePriority?: 'low' | 'normal' | 'high';
};

export function CourseCard({
  course,
  onPress,
  onAddToCart,
  onRemoveFromCart,
  onOpenOwned,
  inCart = false,
  owned = false,
  imagePriority = 'normal',
}: CourseCardProps) {
  const imageUrl = resolveMediaUrl(course.imageUrl);
  const duration = formatDuration(course.durationMinutes);
  const showCartActions = Boolean(onAddToCart || onOpenOwned);
  const cartLabel = owned ? 'Otwórz kurs' : inCart ? 'Już w koszyku' : 'Do koszyka';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Zobacz szczegóły kursu: ${course.title}`}
      android_ripple={{ color: colors.primarySoft, foreground: true }}
      onPress={() => onPress(course.id)}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <View style={styles.media}>
        <View style={styles.placeholder}>
          <Ionicons color={colors.accentAlt} name="book-outline" size={30} />
        </View>
        {imageUrl ? (
          <RemoteImage
            priority={imagePriority}
            recyclingKey={String(course.id)}
            style={styles.image}
            uri={imageUrl}
          />
        ) : null}
      </View>

      <View style={styles.content}>
        <View style={styles.badges}>
          <Badge label={course.categoryName} tone="neutral" />
          {course.isPromoted ? <Badge label="Promowany" tone="accent" /> : null}
          {owned ? <Badge label="Kupiony" tone="info" /> : null}
        </View>

        <AppText size="title" weight="bold" variant="display" numberOfLines={2}>
          {course.title}
        </AppText>

        {duration ? (
          <View style={styles.metaItem}>
            <Ionicons color={colors.textMuted} name="time-outline" size={15} />
            <AppText size="small" tone="muted">
              {duration}
            </AppText>
          </View>
        ) : null}

        <View style={styles.footer}>
          <AppText tone="accent" weight="bold">
            {formatPrice(course.price)}
          </AppText>
          {showCartActions ? (
            <View onStartShouldSetResponder={() => true}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  owned
                    ? `Otwórz kurs: ${course.title}`
                    : inCart
                      ? `Usuń z koszyka: ${course.title}`
                      : `Dodaj do koszyka: ${course.title}`
                }
                onPress={() => {
                  if (owned) {
                    onOpenOwned?.(course.id);
                    return;
                  }
                  if (inCart) {
                    onRemoveFromCart?.(course.id);
                    return;
                  }
                  onAddToCart?.(course);
                }}
                style={({ pressed }) => [
                  styles.cartButton,
                  owned ? styles.cartButtonOwned : null,
                  inCart && !owned ? styles.cartButtonInCart : null,
                  pressed ? styles.cartButtonPressed : null,
                ]}
              >
                {inCart && !owned ? null : (
                  <Ionicons
                    color={owned ? colors.accentAlt : colors.textOnAccent}
                    name={owned ? 'school-outline' : 'cart-outline'}
                    size={16}
                  />
                )}
                <AppText
                  size="small"
                  tone={owned ? 'accentAlt' : inCart ? 'accent' : 'onAccent'}
                  weight="bold"
                >
                  {cartLabel}
                </AppText>
                {inCart && !owned ? (
                  <Ionicons color={colors.accent} name="close-circle" size={17} />
                ) : null}
              </Pressable>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
    ...shadows.card,
  },
  pressed: {
    opacity: 0.94,
    borderColor: colors.accentAltBorder,
    transform: [{ scale: 0.985 }],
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
  content: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  badges: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  cartButton: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderColor: colors.accent,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: 36,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  cartButtonOwned: {
    backgroundColor: colors.surface,
    borderColor: colors.accentAltBorder,
  },
  cartButtonInCart: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  cartButtonPressed: {
    opacity: 0.86,
  },
});
