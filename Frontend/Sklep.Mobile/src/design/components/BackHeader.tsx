import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { IconButton } from '@/design/components/IconButton';
import { colors, spacing } from '@/design/theme';

type BackHeaderProps = {
  label?: string;
  onPress?: () => void;
};

export function BackHeader({ label = 'Wróć', onPress }: BackHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.row}>
      <IconButton
        accessibilityLabel={label}
        name="arrow-back"
        onPress={onPress ?? (() => router.back())}
      />
      <AppText tone="secondary" weight="semibold">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
