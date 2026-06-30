import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';
import { formatDuration, formatPrice } from '@/courses/formatters';
import { resolveMediaUrl } from '@/courses/media';
import type { CourseListItem } from '@/courses/types';

type CourseCardProps = {
  course: CourseListItem;
  onPress: (courseId: number) => void;
};

export function CourseCard({ course, onPress }: CourseCardProps) {
  const imageUrl = resolveMediaUrl(course.imageUrl);
  const duration = formatDuration(course.durationMinutes);

  return (
    <Pressable
      onPress={() => onPress(course.id)}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <View style={styles.media}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons color={colors.textSecondary} name="book-outline" size={30} />
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.badges}>
          <View style={styles.categoryBadge}>
            <AppText size="small" tone="secondary" weight="bold">
              {course.categoryName}
            </AppText>
          </View>
          {course.isPromoted ? (
            <View style={styles.promotedBadge}>
              <Ionicons color={colors.background} name="star" size={12} />
              <AppText size="small" weight="bold" style={styles.promotedText}>
                Promowany
              </AppText>
            </View>
          ) : null}
        </View>

        <AppText size="title" weight="bold" numberOfLines={2}>
          {course.title}
        </AppText>

        <View style={styles.metaRow}>
          {duration ? (
            <View style={styles.metaItem}>
              <Ionicons color={colors.textMuted} name="time-outline" size={15} />
              <AppText size="small" tone="muted">
                {duration}
              </AppText>
            </View>
          ) : null}
          <AppText tone="accent" weight="bold">
            {formatPrice(course.price)}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.86,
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
  metaRow: {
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
});
