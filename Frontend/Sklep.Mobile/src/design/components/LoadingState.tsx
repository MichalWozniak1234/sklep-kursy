import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/design/components/Skeleton';
import { spacing } from '@/design/theme';

type LoadingStateProps = {
  rows?: number;
};

export function LoadingState({ rows = 3 }: LoadingStateProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: rows }).map((_, index) => (
        <View key={index} style={styles.row}>
          <Skeleton height={42} width={42} radius={10} />
          <View style={styles.content}>
            <Skeleton height={16} width="70%" />
            <Skeleton height={12} width="45%" />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  content: {
    flex: 1,
    gap: spacing.sm,
  },
});
