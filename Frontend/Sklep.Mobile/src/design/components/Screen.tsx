import { PropsWithChildren } from 'react';
import { RefreshControlProps, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/design/components/AppText';
import { colors, spacing } from '@/design/theme';

type ScreenProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  refreshControl?: React.ReactElement<RefreshControlProps>;
}>;

export function Screen({ title, subtitle, refreshControl, children }: ScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={refreshControl}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <AppText size="headline" weight="bold">
            {title}
          </AppText>
          {subtitle ? (
            <AppText tone="secondary" style={styles.subtitle}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <View style={styles.body}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    paddingTop: spacing.lg,
  },
  header: {
    gap: spacing.sm,
  },
  subtitle: {
    maxWidth: 360,
  },
  body: {
    gap: spacing.lg,
    marginTop: spacing.xl,
  },
});
