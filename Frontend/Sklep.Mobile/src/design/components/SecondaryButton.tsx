import { Ionicons } from '@expo/vector-icons';
import { PropsWithChildren, useState } from 'react';
import { Platform, Pressable, StyleSheet, ViewStyle } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, hitSlop, radii, spacing } from '@/design/theme';

type SecondaryButtonProps = PropsWithChildren<{
  onPress?: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  tone?: 'default' | 'danger';
  iconRight?: keyof typeof Ionicons.glyphMap;
}>;

export function SecondaryButton({
  children,
  disabled,
  onPress,
  style,
  tone = 'default',
  iconRight,
}: SecondaryButtonProps) {
  const [pressed, setPressed] = useState(false);
  const textTone =
    tone === 'danger'
      ? ('accent' as const)
      : pressed && !disabled
        ? ('accent' as const)
        : ('primary' as const);

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      hitSlop={hitSlop}
      android_ripple={
        disabled ? undefined : { color: colors.accentSoft, foreground: true, borderless: false }
      }
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        styles.button,
        tone === 'danger' ? styles.danger : null,
        disabled ? styles.disabled : null,
        pressed && !disabled ? (tone === 'danger' ? styles.dangerPressed : styles.pressed) : null,
        style,
      ]}
    >
      <AppText tone={textTone} weight="bold" size="small">
        {children}
      </AppText>
      {iconRight ? (
        <Ionicons
          color={tone === 'danger' || pressed ? colors.accent : colors.textPrimary}
          name={iconRight}
          size={17}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    overflow: 'hidden',
  },
  danger: {
    borderColor: colors.accentDark,
    backgroundColor: colors.accentSoft,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.accent,
    transform: [{ translateY: Platform.OS === 'ios' ? 1 : 0 }, { scale: 0.985 }],
  },
  dangerPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
});
