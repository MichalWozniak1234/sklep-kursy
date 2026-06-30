import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import type { CartItem } from '@/cart/types';
import { formatDuration, formatPrice } from '@/courses/formatters';
import { resolveMediaUrl } from '@/courses/media';
import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';

type CartItemRowProps = {
  item: CartItem;
  onRemove: (courseId: number) => void;
};

export function CartItemRow({ item, onRemove }: CartItemRowProps) {
  const imageUrl = resolveMediaUrl(item.imageUrl);
  const duration = formatDuration(item.durationMinutes ?? null);

  return (
    <View style={styles.row}>
      <View style={styles.media}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        ) : (
          <Ionicons color={colors.textSecondary} name="book-outline" size={24} />
        )}
      </View>

      <View style={styles.content}>
        <AppText weight="bold" numberOfLines={2}>
          {item.title}
        </AppText>
        <AppText size="small" tone="secondary">
          {item.categoryName}
          {duration ? ` • ${duration}` : ''}
        </AppText>
        <AppText tone="accent" weight="bold">
          {formatPrice(item.price)}
        </AppText>
      </View>

      <Pressable
        accessibilityLabel={`Usun ${item.title} z koszyka`}
        onPress={() => onRemove(item.courseId)}
        style={({ pressed }) => [styles.removeButton, pressed ? styles.pressed : null]}
      >
        <Ionicons color={colors.danger} name="trash-outline" size={20} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  media: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.sm,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 72,
  },
  image: {
    height: '100%',
    width: '100%',
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  removeButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  pressed: {
    opacity: 0.72,
  },
});
