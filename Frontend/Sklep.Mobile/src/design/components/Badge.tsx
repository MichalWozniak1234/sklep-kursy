import { StyleSheet, View, ViewStyle } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';

type BadgeProps = {
  label: string;
  tone?: 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
  style?: ViewStyle;
};

export function Badge({ label, tone = 'neutral', style }: BadgeProps) {
  const fillText = tone === 'accent' || tone === 'info';

  return (
    <View style={[styles.badge, toneStyle[tone], style]}>
      <AppText
        size="caption"
        weight="bold"
        tone={textTone[tone]}
        style={fillText ? styles.onFill : undefined}
      >
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  neutral: {
    backgroundColor: colors.primarySoft,
  },
  accent: {
    backgroundColor: colors.accent,
  },
  info: {
    backgroundColor: colors.accentAlt,
  },
  success: {
    backgroundColor: colors.accentAltSoft,
  },
  warning: {
    backgroundColor: colors.primarySoft,
  },
  danger: {
    backgroundColor: colors.accentSoft,
  },
  onFill: {
    color: colors.textOnAccent,
  },
});

const toneStyle = {
  neutral: styles.neutral,
  accent: styles.accent,
  info: styles.info,
  success: styles.success,
  warning: styles.warning,
  danger: styles.danger,
};

const textTone = {
  neutral: 'primary' as const,
  accent: 'onAccent' as const,
  info: 'onAccent' as const,
  success: 'accentAlt' as const,
  warning: 'primary' as const,
  danger: 'accent' as const,
};
