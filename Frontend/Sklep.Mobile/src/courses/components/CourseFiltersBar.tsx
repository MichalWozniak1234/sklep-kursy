import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';

type CourseFiltersBarProps = {
  search: string;
  promotedOnly: boolean;
  onSearchChange: (value: string) => void;
  onPromotedToggle: () => void;
};

export function CourseFiltersBar({
  search,
  promotedOnly,
  onSearchChange,
  onPromotedToggle,
}: CourseFiltersBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons color={colors.textMuted} name="search" size={18} />
        <TextInput
          autoCapitalize="none"
          clearButtonMode="while-editing"
          onChangeText={onSearchChange}
          placeholder="Szukaj kursu"
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          style={styles.input}
          value={search}
        />
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: promotedOnly }}
        onPress={onPromotedToggle}
        style={[styles.promotedButton, promotedOnly ? styles.promotedButtonActive : null]}
      >
        <Ionicons color={promotedOnly ? colors.background : colors.warning} name="star" size={16} />
        <AppText
          size="small"
          tone={promotedOnly ? 'primary' : 'secondary'}
          weight="bold"
          style={promotedOnly ? styles.promotedButtonTextActive : undefined}
        >
          Promowane
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  input: {
    color: colors.textPrimary,
    flex: 1,
    fontSize: 15,
    minHeight: 46,
  },
  promotedButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 42,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  promotedButtonActive: {
    backgroundColor: colors.warning,
    borderColor: colors.warning,
  },
  promotedButtonTextActive: {
    color: colors.background,
  },
});
