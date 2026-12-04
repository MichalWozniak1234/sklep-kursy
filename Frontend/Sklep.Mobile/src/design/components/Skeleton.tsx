import { StyleSheet, View, ViewStyle } from 'react-native';

import { colors, radii } from '@/design/theme';

type SkeletonProps = {
  height?: number;
  width?: number | `${number}%`;
  radius?: number;
  style?: ViewStyle;
};

export function Skeleton({ height = 16, width = '100%', radius = radii.md, style }: SkeletonProps) {
  return <View style={[styles.base, { height, width, borderRadius: radius }, style]} />;
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.border,
    opacity: 0.7,
  },
});
