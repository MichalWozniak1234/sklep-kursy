import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, hitSlop, radii, spacing } from '@/design/theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  style?: ViewStyle;
  /** Tighter padding so a row of chips can share one screen width. */
  compact?: boolean;
  /** Stretch to fill leftover space in a row. */
  fill?: boolean;
};

export function Chip({ label, selected, icon, onPress, style, compact, fill }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={hitSlop}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        compact ? styles.compact : null,
        fill ? styles.fill : null,
        selected ? styles.selected : null,
        pressed ? styles.pressed : null,
        style,
      ]}
    >
      {icon ? (
        <Ionicons
          color={selected ? colors.textOnAccent : colors.accent}
          name={icon}
          size={compact ? 12 : 14}
        />
      ) : null}
      <AppText
        size={compact ? 'caption' : 'small'}
        weight="semibold"
        tone={selected ? 'onAccent' : 'secondary'}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.85}
        style={[styles.label, fill ? styles.fillLabel : null]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const CHIP_HEIGHT = 36;

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    flexDirection: 'row',
    flexGrow: 0,
    flexShrink: 0,
    gap: spacing.xs,
    height: CHIP_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  compact: {
    height: 32,
    paddingHorizontal: spacing.sm,
  },
  fill: {
    alignSelf: 'stretch',
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  selected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  pressed: {
    opacity: 0.82,
  },
  label: {
    includeFontPadding: false,
    lineHeight: 16,
    textAlignVertical: 'center',
  },
  fillLabel: {
    textAlign: 'center',
  },
});
