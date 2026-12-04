import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { Badge } from '@/design/components/Badge';
import { colors, radii, shadows, spacing } from '@/design/theme';

type ListRowProps = {
  title: string;
  subtitle?: string;
  meta?: string;
  badge?: string;
  badgeTone?: 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  onLongPress?: () => void;
  showChevron?: boolean;
};

export function ListRow({
  title,
  subtitle,
  meta,
  badge,
  badgeTone = 'neutral',
  icon = 'document-text-outline',
  onPress,
  onLongPress,
  showChevron = true,
}: ListRowProps) {
  return (
    <Pressable
      accessibilityRole={onPress || onLongPress ? 'button' : undefined}
      disabled={!onPress && !onLongPress}
      hitSlop={onPress || onLongPress ? { top: 4, bottom: 4, left: 0, right: 0 } : undefined}
      android_ripple={
        onPress || onLongPress
          ? { color: colors.primarySoft, foreground: true, borderless: false }
          : undefined
      }
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.row,
        pressed && (onPress || onLongPress) ? styles.pressed : null,
      ]}
    >
      <View style={styles.iconWrap}>
        <Ionicons color={colors.accentAlt} name={icon} size={20} />
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <AppText weight="semibold" numberOfLines={2} style={styles.title}>
            {title}
          </AppText>
          {badge ? <Badge label={badge} tone={badgeTone} /> : null}
        </View>
        {subtitle ? (
          <AppText size="small" tone="secondary" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
        {meta ? (
          <AppText size="caption" tone="muted">
            {meta}
          </AppText>
        ) : null}
      </View>
      {showChevron && onPress ? (
        <Ionicons color={colors.accentAlt} name="chevron-forward" size={18} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 64,
    padding: spacing.lg,
    overflow: 'hidden',
    ...shadows.soft,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.accentAltBorder,
    transform: [{ scale: 0.99 }],
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: colors.accentAltSoft,
    borderRadius: radii.md,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  titleRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    flexShrink: 1,
  },
});
