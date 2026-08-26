import { StyleSheet, View } from 'react-native';

import { formatPrice } from '@/courses/formatters';
import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';

type CartSummaryPanelProps = {
  totalItems: number;
  totalPrice: number;
};

export function CartSummaryPanel({ totalItems, totalPrice }: CartSummaryPanelProps) {
  return (
    <View style={styles.panel}>
      <View>
        <AppText size="small" tone="secondary">
          Liczba kursów
        </AppText>
        <AppText size="title" weight="bold" variant="display">
          {totalItems}
        </AppText>
      </View>
      <View style={styles.totalBlock}>
        <AppText size="small" tone="secondary">
          Suma
        </AppText>
        <AppText size="title" tone="accent" weight="bold">
          {formatPrice(totalPrice)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
    padding: spacing.lg,
    ...shadows.soft,
  },
  totalBlock: {
    alignItems: 'flex-end',
  },
});
