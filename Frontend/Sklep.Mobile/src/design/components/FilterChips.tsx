import { Chip } from '@/design/components/Chip';
import { ScrollView, StyleSheet, View } from 'react-native';

import { spacing } from '@/design/theme';

export type FilterChipItem = {
  id: number;
  label: string;
};

type FilterChipsProps = {
  items: FilterChipItem[];
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export function FilterChips({ items, selectedId, onSelect }: FilterChipsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <ScrollView
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      <View style={styles.row}>
        {items.map((item) => (
          <Chip
            key={item.id}
            label={item.label}
            selected={item.id === selectedId}
            onPress={() => onSelect(item.id)}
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
