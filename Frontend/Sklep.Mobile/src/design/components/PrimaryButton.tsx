import { PropsWithChildren } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  ViewStyle,
} from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, hitSlop, radii, shadows, spacing } from '@/design/theme';

type PrimaryButtonProps = PropsWithChildren<{
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}>;

export function PrimaryButton({ children, disabled, loading, onPress, style }: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      hitSlop={hitSlop}
      android_ripple={
        isDisabled
          ? undefined
          : { color: 'rgba(255,255,255,0.22)', foreground: true, borderless: false }
      }
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isDisabled ? styles.disabled : null,
        pressed && !isDisabled ? styles.pressed : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.textOnAccent} />
      ) : (
        <AppText tone="onAccent" weight="bold" size="small">
          {children}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    overflow: 'hidden',
    ...shadows.soft,
  },
  disabled: {
    backgroundColor: colors.borderStrong,
    shadowOpacity: 0,
    elevation: 0,
  },
  pressed: {
    backgroundColor: colors.accentDark,
    transform: [{ translateY: Platform.OS === 'ios' ? 1 : 0 }, { scale: 0.985 }],
  },
});
