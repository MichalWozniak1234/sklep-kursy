import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';

type PaginationProps = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
};

type PageItem = number | 'ellipsis';

function getPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: PageItem[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    items.push('ellipsis');
  }

  for (let page = windowStart; page <= windowEnd; page += 1) {
    items.push(page);
  }

  if (windowEnd < totalPages - 1) {
    items.push('ellipsis');
  }

  items.push(totalPages);
  return items;
}

export function Pagination({ currentPage, pageSize, totalItems, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  if (totalItems <= pageSize) {
    return null;
  }

  const items = getPageItems(currentPage, totalPages);
  const canGoPrev = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Poprzednia strona"
        accessibilityRole="button"
        disabled={!canGoPrev}
        onPress={() => onPageChange(currentPage - 1)}
        style={({ pressed }) => [
          styles.button,
          !canGoPrev ? styles.disabled : null,
          pressed && canGoPrev ? styles.pressed : null,
        ]}
      >
        <Ionicons
          color={canGoPrev ? colors.textPrimary : colors.textMuted}
          name="chevron-back"
          size={14}
        />
      </Pressable>

      {items.map((item, index) =>
        item === 'ellipsis' ? (
          <View key={`ellipsis-${index}`} style={styles.ellipsis}>
            <AppText size="caption" tone="muted">
              …
            </AppText>
          </View>
        ) : (
          <Pressable
            key={item}
            accessibilityLabel={`Strona ${item}`}
            accessibilityRole="button"
            accessibilityState={{ selected: item === currentPage }}
            onPress={() => onPageChange(item)}
            style={({ pressed }) => [
              styles.button,
              item === currentPage ? styles.active : null,
              pressed && item !== currentPage ? styles.pressed : null,
            ]}
          >
            <AppText
              size="caption"
              weight="bold"
              tone={item === currentPage ? 'onAccent' : 'primary'}
              style={styles.label}
            >
              {item}
            </AppText>
          </Pressable>
        ),
      )}

      <Pressable
        accessibilityLabel="Następna strona"
        accessibilityRole="button"
        disabled={!canGoNext}
        onPress={() => onPageChange(currentPage + 1)}
        style={({ pressed }) => [
          styles.button,
          !canGoNext ? styles.disabled : null,
          pressed && canGoNext ? styles.pressed : null,
        ]}
      >
        <Ionicons
          color={canGoNext ? colors.textPrimary : colors.textMuted}
          name="chevron-forward"
          size={14}
        />
      </Pressable>
    </View>
  );
}

const BUTTON_SIZE = 28;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    paddingTop: spacing.sm,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    height: BUTTON_SIZE,
    justifyContent: 'center',
    minWidth: BUTTON_SIZE,
    paddingHorizontal: spacing.xs,
  },
  active: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  disabled: {
    opacity: 0.4,
  },
  ellipsis: {
    alignItems: 'center',
    height: BUTTON_SIZE,
    justifyContent: 'center',
    width: 14,
  },
  label: {
    includeFontPadding: false,
  },
  pressed: {
    opacity: 0.82,
  },
});
