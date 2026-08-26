import { StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';

type InlineNoticeProps = {
  title: string;
  description?: string;
  tone?: 'info' | 'success' | 'warning' | 'danger';
};

export function InlineNotice({ title, description, tone = 'info' }: InlineNoticeProps) {
  return (
    <View style={[styles.container, toneStyle[tone]]}>
      <AppText weight="semibold">{title}</AppText>
      {description ? <AppText tone="secondary">{description}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.lg,
  },
  info: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
  },
  success: {
    backgroundColor: colors.accentAltSoft,
    borderColor: colors.accentAlt,
  },
  warning: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryMid,
  },
  danger: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentDark,
  },
});

const toneStyle = {
  info: styles.info,
  success: styles.success,
  warning: styles.warning,
  danger: styles.danger,
};
