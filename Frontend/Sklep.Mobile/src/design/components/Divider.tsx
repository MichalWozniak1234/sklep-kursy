import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/design/theme';

export function Divider() {
  return <View style={styles.line} />;
}

const styles = StyleSheet.create({
  line: {
    backgroundColor: colors.border,
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.sm,
    width: '100%',
  },
});
