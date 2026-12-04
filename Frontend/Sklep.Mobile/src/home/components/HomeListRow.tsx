import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';

export type RowTone = 'cyan' | 'pink' | 'navy';

type HomeListRowProps = {
  title: string;
  subtitle?: string;
  /** Short value on the right, e.g. a time or a deadline. */
  trailing?: string;
  /** Second line under the trailing value, e.g. the date of a class. */
  trailingMeta?: string;
  trailingUrgent?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: RowTone;
  /** Replaces the icon square, used by news rows with a date block. */
  leading?: ReactNode;
  /** Small dot in front of the title, for unread items. */
  unread?: boolean;
  onPress: () => void;
};

export function HomeListRow({
  title,
  subtitle,
  trailing,
  trailingMeta,
  trailingUrgent = false,
  icon,
  tone = 'cyan',
  leading,
  unread = false,
  onPress,
}: HomeListRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      android_ripple={{ color: colors.primarySoft, foreground: true }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
    >
      {leading ??
        (icon ? (
          <View style={[styles.iconWrap, iconWrapTone[tone]]}>
            <Ionicons color={iconColor[tone]} name={icon} size={17} />
          </View>
        ) : null)}

      <View style={styles.content}>
        <View style={styles.titleRow}>
          {unread ? <View style={styles.dot} /> : null}
          <AppText weight="semibold" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
        </View>
        {subtitle ? (
          <AppText size="small" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {trailing || trailingMeta ? (
        <View style={styles.trailing}>
          {trailing ? (
            <AppText
              size="caption"
              weight="bold"
              tone={trailingUrgent ? 'accent' : 'secondary'}
              numberOfLines={1}
            >
              {trailing}
            </AppText>
          ) : null}
          {trailingMeta ? (
            <AppText size="caption" tone="muted" numberOfLines={1}>
              {trailingMeta}
            </AppText>
          ) : null}
        </View>
      ) : null}
      <Ionicons color={colors.borderStrong} name="chevron-forward" size={16} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 62,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: radii.md,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  cyan: {
    backgroundColor: colors.accentAltSoft,
  },
  pink: {
    backgroundColor: colors.accentSoft,
  },
  navy: {
    backgroundColor: colors.primarySoft,
  },
  content: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  title: {
    flexShrink: 1,
  },
  trailing: {
    alignItems: 'flex-end',
    gap: 2,
  },
  dot: {
    backgroundColor: colors.accent,
    borderRadius: radii.pill,
    height: 7,
    width: 7,
  },
});

const iconWrapTone: Record<RowTone, ViewStyle> = {
  cyan: styles.cyan,
  pink: styles.pink,
  navy: styles.navy,
};

const iconColor: Record<RowTone, string> = {
  cyan: colors.accentAlt,
  pink: colors.accent,
  navy: colors.primaryMid,
};
