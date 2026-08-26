import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { colors, fonts, radii, spacing } from '@/design/theme';

type SearchFieldProps = TextInputProps & {
  value: string;
  onChangeText: (value: string) => void;
};

export function SearchField({ value, onChangeText, placeholder = 'Szukaj', ...props }: SearchFieldProps) {
  return (
    <View style={styles.box}>
      <Ionicons color={colors.textMuted} name="search" size={18} />
      <TextInput
        {...props}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        returnKeyType="search"
        style={styles.input}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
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
    fontFamily: fonts.bodyRegular,
    fontSize: 15,
    minHeight: 46,
  },
});
