import { Children, Fragment, isValidElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radii, shadows } from '@/design/theme';

type HomeCardProps = {
  children: ReactNode;
};

/** One surface per section: rows share a card and are split by hairlines instead of floating apart. */
export function HomeCard({ children }: HomeCardProps) {
  const items = Children.toArray(children).filter(Boolean);

  return (
    <View style={styles.card}>
      {items.map((child, index) => (
        <Fragment key={isValidElement(child) && child.key != null ? child.key : `row-${index}`}>
          {index > 0 ? <View style={styles.divider} /> : null}
          {child}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
    ...shadows.soft,
  },
  divider: {
    backgroundColor: colors.border,
    height: StyleSheet.hairlineWidth,
  },
});
