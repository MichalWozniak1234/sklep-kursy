import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import type { CartItem, CartItemIssue } from '@/cart/types';
import { formatDuration, formatPrice } from '@/courses/formatters';
import { resolveMediaUrl } from '@/courses/media';
import { AppText } from '@/design/components/AppText';
import { Badge } from '@/design/components/Badge';
import { IconButton } from '@/design/components/IconButton';
import { RemoteImage } from '@/design/components/RemoteImage';
import { colors, radii, shadows, spacing } from '@/design/theme';

type CartItemRowProps = {
  item: CartItem;
  issue?: CartItemIssue;
  onPress?: (courseId: number) => void;
  onRemove: (courseId: number) => void;
};

const issueBadge: Record<CartItemIssue['kind'], { label: string; tone: 'danger' | 'info' | 'warning' }> = {
  unavailable: { label: 'Kurs niedostępny', tone: 'danger' },
  owned: { label: 'Już kupiony', tone: 'info' },
  'price-changed': { label: 'Nowa cena', tone: 'warning' },
};

export function CartItemRow({ item, issue, onPress, onRemove }: CartItemRowProps) {
  const imageUrl = resolveMediaUrl(item.imageUrl);
  const duration = formatDuration(item.durationMinutes ?? null);
  const badge = issue ? issueBadge[issue.kind] : null;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={onPress ? `Zobacz szczegóły kursu: ${item.title}` : undefined}
      disabled={!onPress}
      onPress={onPress ? () => onPress(item.courseId) : undefined}
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
    >
      <View style={styles.media}>
        {imageUrl ? (
          <RemoteImage recyclingKey={String(item.courseId)} style={styles.image} uri={imageUrl} />
        ) : (
          <Ionicons color={colors.accentAlt} name="book-outline" size={24} />
        )}
      </View>

      <View style={styles.content}>
        <AppText weight="semibold" numberOfLines={2}>
          {item.title}
        </AppText>
        <AppText size="small" tone="secondary">
          {item.categoryName}
          {duration ? ` • ${duration}` : ''}
        </AppText>
        <View style={styles.priceRow}>
          <AppText tone="accent" weight="bold">
            {formatPrice(item.price)}
          </AppText>
          {issue?.kind === 'price-changed' ? (
            <AppText size="small" tone="muted" style={styles.previousPrice}>
              {formatPrice(issue.previousPrice)}
            </AppText>
          ) : null}
        </View>
        {badge ? <Badge label={badge.label} tone={badge.tone} /> : null}
      </View>

      <View onStartShouldSetResponder={() => true}>
        <IconButton
          accessibilityLabel={`Usuń ${item.title} z koszyka`}
          color={colors.accentDark}
          name="trash-outline"
          onPress={() => onRemove(item.courseId)}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    ...shadows.soft,
  },
  pressed: {
    borderColor: colors.accentAltBorder,
    opacity: 0.94,
  },
  media: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.md,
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
  priceRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  previousPrice: {
    textDecorationLine: 'line-through',
  },
});
