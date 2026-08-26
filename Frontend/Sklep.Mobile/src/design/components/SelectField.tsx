import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/design/components/AppText';
import { colors, hitSlop, radii, shadows, spacing } from '@/design/theme';

export type SelectOption = {
  id: number;
  label: string;
};

type SelectFieldProps = {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export function SelectField({
  label = 'Semestr',
  placeholder = 'Wybierz semestr',
  options,
  selectedId,
  onSelect,
}: SelectFieldProps) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const selected = useMemo(
    () => options.find((item) => item.id === selectedId),
    [options, selectedId],
  );

  if (options.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      {label ? (
        <AppText size="caption" tone="muted" weight="semibold" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Otwiera listę opcji"
        accessibilityState={{ expanded: open }}
        hitSlop={hitSlop}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.field, pressed ? styles.pressed : null]}
      >
        <AppText numberOfLines={1} tone={selected ? 'primary' : 'muted'} weight="medium" style={styles.value}>
          {selected?.label ?? placeholder}
        </AppText>
        <Ionicons color={colors.accentAlt} name="chevron-down" size={18} />
      </Pressable>

      <Modal animationType="fade" onRequestClose={() => setOpen(false)} transparent visible={open}>
        <View style={styles.overlay}>
          <Pressable accessibilityLabel="Zamknij listę" onPress={() => setOpen(false)} style={StyleSheet.absoluteFill} />
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
            <View style={styles.handle} />
            <AppText size="title" weight="bold" variant="display" style={styles.sheetTitle}>
              {label}
            </AppText>
            <ScrollView bounces={false} keyboardShouldPersistTaps="handled" style={styles.list}>
              {options.map((option) => {
                const isSelected = option.id === selectedId;
                return (
                  <Pressable
                    key={option.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      onSelect(option.id);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      isSelected ? styles.optionSelected : null,
                      pressed ? styles.optionPressed : null,
                    ]}
                  >
                    <AppText
                      weight={isSelected ? 'semibold' : 'medium'}
                      tone={isSelected ? 'accent' : 'primary'}
                      style={styles.optionLabel}
                    >
                      {option.label}
                    </AppText>
                    {isSelected ? <Ionicons color={colors.accent} name="checkmark" size={20} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  label: {
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  field: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
  },
  value: {
    flex: 1,
  },
  overlay: {
    backgroundColor: 'rgba(38, 63, 103, 0.35)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    gap: spacing.md,
    maxHeight: '72%',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    ...shadows.card,
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: colors.borderStrong,
    borderRadius: radii.pill,
    height: 4,
    width: 36,
  },
  sheetTitle: {
    paddingHorizontal: spacing.xs,
  },
  list: {
    flexGrow: 0,
  },
  option: {
    alignItems: 'center',
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  optionSelected: {
    backgroundColor: colors.accentSoft,
  },
  optionPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  optionLabel: {
    flex: 1,
  },
});
