import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { formatDate, formatDuration } from '@/courses/formatters';
import { resolveMediaUrl } from '@/courses/media';
import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';
import type { MyCourseListItem } from '@/my-courses/types';

type MyCourseCardProps = {
  course: MyCourseListItem;
  onPress: (courseId: number) => void;
};

export function MyCourseCard({ course, onPress }: MyCourseCardProps) {
  const imageUrl = resolveMediaUrl(course.imageUrl);
  const duration = formatDuration(course.durationMinutes);
  const activatedAt = formatDate(course.activatedAt);
  const progress = Math.round(course.progressPercentage);

  return (
    <Pressable
      onPress={() => onPress(course.courseId)}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <View style={styles.media}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons color={colors.textSecondary} name="school-outline" size={32} />
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.badges}>
          <View style={styles.categoryBadge}>
            <AppText size="small" tone="secondary" weight="bold">
              {course.categoryName || 'Kurs'}
            </AppText>
          </View>
          <View style={styles.statusBadge}>
            <AppText size="small" weight="bold" style={styles.statusText}>
              {course.statusLabel}
            </AppText>
          </View>
        </View>

        <AppText size="title" weight="bold" numberOfLines={2}>
          {course.title}
        </AppText>

        <View style={styles.metaColumn}>
          {duration ? (
            <View style={styles.metaItem}>
              <Ionicons color={colors.textMuted} name="time-outline" size={15} />
              <AppText size="small" tone="muted">
                {duration}
              </AppText>
            </View>
          ) : null}
          {activatedAt ? (
            <View style={styles.metaItem}>
              <Ionicons color={colors.textMuted} name="calendar-outline" size={15} />
              <AppText size="small" tone="muted">
                Aktywny od {activatedAt}
              </AppText>
            </View>
          ) : null}
        </View>

        {progress > 0 ? (
          <View style={styles.progressBlock}>
            <View style={styles.progressHeader}>
              <AppText size="small" tone="muted">
                Postep
              </AppText>
              <AppText size="small" tone="accent" weight="bold">
                {progress}%
              </AppText>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${Math.min(progress, 100)}%` }]} />
            </View>
          </View>
        ) : null}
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
  statusBadge: {
    backgroundColor: colors.accentAlt,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusText: {
    color: colors.background,
  },
  metaColumn: {
    gap: spacing.xs,
  },
  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  progressBlock: {
    gap: spacing.xs,
  },
  progressHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressTrack: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.sm,
    height: 8,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: colors.accent,
    height: '100%',
  },
});
