import { Ionicons } from '@expo/vector-icons';
import { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, hitSlop, radii, spacing } from '@/design/theme';
import { HomeCard } from '@/home/components/HomeCard';

type HomeSectionProps = PropsWithChildren<{
  title: string;
  count?: number;
  actionLabel?: string;
  onAction?: () => void;
  isEmpty?: boolean;
  emptyText?: string;
  emptyIcon?: keyof typeof Ionicons.glyphMap;
  /** Rows share one card with hairlines; turn off for sections built from full cards. */
  grouped?: boolean;
}>;

export function HomeSection({
  title,
  count,
  actionLabel,
  onAction,
  isEmpty = false,
  emptyText,
  emptyIcon = 'ellipse-outline',
  grouped = true,
  children,
}: HomeSectionProps) {
  const showCount = typeof count === 'number' && count > 0;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.accent} />
          <AppText size="title" weight="bold" variant="display" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
          {showCount ? (
            <View style={styles.count}>
              <AppText size="caption" weight="bold" tone="secondary">
                {count}
              </AppText>
            </View>
          ) : null}
        </View>
        {actionLabel && onAction ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={hitSlop}
            onPress={onAction}
            style={({ pressed }) => [styles.action, pressed ? styles.actionPressed : null]}
          >
            <AppText size="small" tone="accent" weight="bold">
              {actionLabel}
            </AppText>
            <Ionicons color={colors.accent} name="chevron-forward" size={14} />
          </Pressable>
        ) : null}
      </View>

      {isEmpty ? (
        <View style={styles.empty}>
          <Ionicons color={colors.textMuted} name={emptyIcon} size={18} />
          <AppText size="small" tone="muted" style={styles.emptyText}>
            {emptyText}
          </AppText>
        </View>
      ) : grouped ? (
        <HomeCard>{children}</HomeCard>
      ) : (
        <View style={styles.stack}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
    paddingTop: spacing.sm,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.sm,
  },
  accent: {
    backgroundColor: colors.accent,
    borderRadius: radii.pill,
    height: 16,
    width: 3,
  },
  title: {
    flexShrink: 1,
  },
  count: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    minWidth: 24,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  action: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  actionPressed: {
    opacity: 0.6,
  },
  empty: {
    alignItems: 'center',
    borderColor: colors.borderStrong,
    borderRadius: radii.lg,
    borderStyle: 'dashed',
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  emptyText: {
    flexShrink: 1,
  },
  stack: {
    gap: spacing.md,
  },
});
