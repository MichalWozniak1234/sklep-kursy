import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip } from '@/design/components/Chip';
import { spacing } from '@/design/theme';
import type { CourseCategory } from '@/courses/types';

type CategoryFilterProps = {
  categories: CourseCategory[];
  selectedCategoryId?: number;
  onSelect: (categoryId?: number) => void;
  promotedOnly?: boolean;
  onPromotedToggle?: () => void;
};

export function CategoryFilter({
  categories,
  selectedCategoryId,
  onSelect,
  promotedOnly = false,
  onPromotedToggle,
}: CategoryFilterProps) {
  return (
    <ScrollView
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      <View style={styles.row}>
        <Chip label="Wszystkie" selected={!selectedCategoryId} onPress={() => onSelect(undefined)} />
        {onPromotedToggle ? (
          <Chip
            icon="star"
            label="Promowane"
            selected={promotedOnly}
            onPress={onPromotedToggle}
          />
        ) : null}
        {categories.map((category) => (
          <Chip
            key={category.id}
            label={category.name}
            selected={selectedCategoryId === category.id}
            onPress={() => onSelect(category.id)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  content: {
    flexGrow: 0,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    flexGrow: 0,
    gap: spacing.sm,
    height: 40,
    paddingRight: spacing.xl,
  },
});
