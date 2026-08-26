import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';

export type QuickAction = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
};

const TILE_TONES = ['cyan', 'pink', 'navy'] as const;
type TileTone = (typeof TILE_TONES)[number];

/** Icon tiles on one swipeable line, so shortcuts never push content down. */
export function QuickActions({ items }: { items: QuickAction[] }) {
  return (
    <ScrollView horizontal contentContainerStyle={styles.row} showsHorizontalScrollIndicator={false}>
      {items.map((item, index) => {
        const tone = TILE_TONES[index % TILE_TONES.length];
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={item.onPress}
            style={({ pressed }) => [styles.tile, pressed ? styles.pressed : null]}
          >
            <View style={[styles.iconWell, iconWellTone[tone]]}>
              <Ionicons color={iconColor[tone]} name={item.icon} size={20} />
            </View>
            <AppText size="caption" weight="semibold" numberOfLines={2} style={styles.label}>
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingRight: spacing.xs,
  },
  tile: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.sm,
    height: 96,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    width: 96,
    ...shadows.soft,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.accentAltBorder,
    transform: [{ scale: 0.97 }],
  },
  iconWell: {
    alignItems: 'center',
    borderRadius: radii.md,
    height: 36,
    justifyContent: 'center',
    width: 36,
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
  label: {
    height: 28,
    textAlign: 'center',
    width: '100%',
  },
});

const iconWellTone: Record<TileTone, ViewStyle> = {
  cyan: styles.cyan,
  pink: styles.pink,
  navy: styles.navy,
};

const iconColor: Record<TileTone, string> = {
  cyan: colors.accentAlt,
  pink: colors.accent,
  navy: colors.primaryMid,
};
