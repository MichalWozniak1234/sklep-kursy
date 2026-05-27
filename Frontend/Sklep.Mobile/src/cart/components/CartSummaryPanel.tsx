import { StyleSheet, View } from 'react-native';

import { formatPrice } from '@/courses/formatters';
import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';

type CartSummaryPanelProps = {
  totalItems: number;
  totalPrice: number;
};

export function CartSummaryPanel({ totalItems, totalPrice }: CartSummaryPanelProps) {
  return (
    <View style={styles.panel}>
      <View>
        <AppText tone="secondary">Liczba kursow</AppText>
        <AppText size="title" weight="bold">
          {totalItems}
        </AppText>
      </View>
      <View style={styles.totalBlock}>
        <AppText tone="secondary">Suma</AppText>
        <AppText size="title" tone="accent" weight="bold">
          {formatPrice(totalPrice)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
    padding: spacing.lg,
  },
  totalBlock: {
    alignItems: 'flex-end',
  },
});
