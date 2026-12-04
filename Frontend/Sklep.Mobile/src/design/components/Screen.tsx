import { usePathname, useRouter } from 'expo-router';
import { PropsWithChildren, ReactNode } from 'react';
import { RefreshControlProps, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/design/components/AppText';
import { IconButton } from '@/design/components/IconButton';
import { useLayout } from '@/design/layout';
import { FadeSlideIn } from '@/design/motion';
import { colors, spacing } from '@/design/theme';
import { isTabRootPath } from '@/navigation/routes';

type ScreenProps = PropsWithChildren<{
  title: string;
  headerRight?: ReactNode;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  scroll?: boolean;
  scrollEnabled?: boolean;
  showBack?: boolean;
  /** Override the default bottom breathing room, e.g. for screens ending with a pinned footer. */
  contentPaddingBottom?: number;
}>;

export function Screen({
  title,
  headerRight,
  refreshControl,
  scroll = true,
  scrollEnabled = true,
  showBack,
  contentPaddingBottom,
  children,
}: ScreenProps) {
  const layout = useLayout();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const canGoBack = showBack ?? !isTabRootPath(pathname);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  };

  const header = (
    <View
      style={[
        styles.headerBar,
        {
          paddingHorizontal: layout.screenPaddingX,
          maxWidth: layout.contentMaxWidth,
          width: '100%' as const,
          alignSelf: 'center' as const,
        },
      ]}
    >
      <View style={styles.side}>{canGoBack ? <IconButton accessibilityLabel="Wróć" name="arrow-back" onPress={handleBack} /> : null}</View>
      <AppText size="title" weight="bold" variant="display" numberOfLines={1} style={styles.title}>
        {title}
      </AppText>
      <View style={[styles.side, styles.sideRight]}>{headerRight}</View>
    </View>
  );

  const body = (
    <FadeSlideIn delay={50} slide={false} style={[styles.body, { gap: layout.gap }, scroll ? null : styles.flex]}>
      {children}
    </FadeSlideIn>
  );

  const contentStyle = [
    styles.content,
    {
      paddingHorizontal: layout.screenPaddingX,
      paddingBottom: contentPaddingBottom ?? layout.screenPaddingBottom,
      maxWidth: layout.contentMaxWidth,
      width: '100%' as const,
      alignSelf: 'center' as const,
    },
  ];

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top }]}>
      {header}
      {scroll ? (
        <ScrollView
          automaticallyAdjustContentInsets={false}
          automaticallyAdjustsScrollIndicatorInsets={false}
          contentContainerStyle={contentStyle}
          contentInsetAdjustmentBehavior="never"
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          scrollEnabled={scrollEnabled}
          showsVerticalScrollIndicator={false}
        >
          {body}
        </ScrollView>
      ) : (
        <View style={[contentStyle, styles.flex]}>{body}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerBar: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    minHeight: 56,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
  },
  side: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    minWidth: 44,
  },
  sideRight: {
    justifyContent: 'flex-end',
  },
  title: {
    flexShrink: 1,
    maxWidth: '58%',
    textAlign: 'center',
  },
  content: {
    flexGrow: 1,
    paddingTop: spacing.lg,
  },
  flex: {
    flex: 1,
  },
  body: {
    flexGrow: 1,
  },
});
