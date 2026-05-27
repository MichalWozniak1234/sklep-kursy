import { StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';

type InlineNoticeProps = {
  title: string;
  description?: string;
};

export function InlineNotice({ title, description }: InlineNoticeProps) {
  return (
    <View style={styles.container}>
      <AppText weight="bold">{title}</AppText>
      {description ? <AppText tone="secondary">{description}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.lg,
  },
});
