import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';

import { colors, hitSlop, radii } from '@/design/theme';

type IconButtonProps = {
  name: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  color?: string;
  size?: number;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

export function IconButton({
  name,
  onPress,
  color = colors.primary,
  size = 20,
  style,
  accessibilityLabel,
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      hitSlop={hitSlop}
      android_ripple={{ color: colors.accentSoft, borderless: true }}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed ? styles.pressed : null, style]}
    >
      <Ionicons color={color} name={name} size={size} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  pressed: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.accentAlt,
    transform: [{ scale: 0.96 }],
  },
});
