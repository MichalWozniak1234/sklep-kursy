import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';

type FormModuleTileProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  onPress: () => void;
};

export function FormModuleTile({ icon, label, value, onPress }: FormModuleTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      android_ripple={{ color: colors.primarySoft, foreground: true }}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed ? styles.pressed : null]}
    >
      <View style={styles.iconWrap}>
        <Ionicons color={colors.accentAlt} name={icon} size={18} />
      </View>
      <AppText size="title" weight="bold" variant="display" numberOfLines={1}>
        {value}
      </AppText>
      <AppText size="small" weight="semibold" tone="secondary" numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flex: 1,
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 104,
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    ...shadows.soft,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.accentAltBorder,
    transform: [{ scale: 0.98 }],
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: colors.accentAltSoft,
    borderRadius: radii.pill,
    height: 36,
    justifyContent: 'center',
    marginBottom: spacing.xs,
    width: 36,
  },
});
