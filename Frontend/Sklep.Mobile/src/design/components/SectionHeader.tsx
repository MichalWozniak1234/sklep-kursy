import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, hitSlop, radii, spacing } from '@/design/theme';

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  /** When given, the label becomes a tappable link instead of a static pill. */
  onAction?: () => void;
};

export function SectionHeader({ title, actionLabel, onAction }: SectionHeaderProps) {
  return (
    <View style={styles.container}>
      <AppText size="title" weight="bold" variant="display" style={styles.title}>
        {title}
      </AppText>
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
      ) : actionLabel ? (
        <View style={styles.badge}>
          <AppText size="small" tone="accent" weight="bold">
            {actionLabel}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flexShrink: 1,
  },
  action: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  actionPressed: {
    opacity: 0.6,
  },
  badge: {
    backgroundColor: colors.accentSoft,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
});
