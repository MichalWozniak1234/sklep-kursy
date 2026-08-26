import { useWindowDimensions } from 'react-native';

import { spacing } from '@/design/theme';

export function useLayout() {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 380;
  const isWide = width >= 768;

  return {
    width,
    height,
    isCompact,
    isWide,
    contentMaxWidth: isWide ? 720 : undefined,
    screenPaddingX: isCompact ? spacing.lg : isWide ? spacing.xxxl : spacing.xl,
    screenPaddingBottom: spacing.xxxl + 8,
    titleSize: isCompact ? ('title' as const) : ('headline' as const),
    gap: isCompact ? spacing.md : spacing.lg,
  };
}
