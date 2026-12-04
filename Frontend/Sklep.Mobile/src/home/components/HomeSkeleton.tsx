import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/design/components/Skeleton';
import { radii, spacing } from '@/design/theme';

/** Placeholder shaped like the real dashboard, so the first paint does not jump. */
export function HomeSkeleton() {
  return (
    <View style={styles.wrap}>
      <Skeleton height={248} radius={radii.xl} />
      <View style={styles.section}>
        <Skeleton height={20} width="32%" />
        <Skeleton height={108} radius={radii.lg} />
      </View>
      <View style={styles.section}>
        <Skeleton height={20} width="40%" />
        <Skeleton height={132} radius={radii.lg} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xl,
  },
  section: {
    gap: spacing.md,
  },
});
