import { Text, TextProps, StyleSheet } from 'react-native';

import { colors, fonts, typography } from '@/design/theme';

type AppTextProps = TextProps & {
  tone?: 'primary' | 'secondary' | 'muted' | 'accent' | 'accentAlt' | 'onAccent';
  size?: 'caption' | 'small' | 'body' | 'title' | 'headline' | 'display';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  variant?: 'body' | 'display' | 'mono';
};

const toneColor = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  accent: colors.accent,
  accentAlt: colors.accentAlt,
  onAccent: colors.textOnAccent,
};

export function AppText({
  children,
  style,
  tone = 'primary',
  size = 'body',
  weight = 'regular',
  variant,
  ...props
}: AppTextProps) {
  const resolvedVariant = variant ?? (size === 'title' || size === 'headline' || size === 'display' ? 'display' : 'body');

  return (
    <Text
      {...props}
      style={[
        styles.base,
        sizeStyle[size],
        { color: toneColor[tone], fontFamily: resolveFont(resolvedVariant, weight) },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

function resolveFont(variant: 'body' | 'display' | 'mono', weight: AppTextProps['weight']) {
  if (variant === 'mono') {
    if (weight === 'bold') {
      return fonts.monoBold;
    }
    if (weight === 'semibold' || weight === 'medium') {
      return fonts.monoSemiBold;
    }
    return fonts.monoRegular;
  }

  if (variant === 'display') {
    if (weight === 'bold' || weight === 'semibold' || weight === 'medium') {
      return fonts.displayBold;
    }
    return fonts.displayRegular;
  }

  if (weight === 'bold') {
    return fonts.bodyBold;
  }
  if (weight === 'semibold') {
    return fonts.bodySemiBold;
  }
  if (weight === 'medium') {
    return fonts.bodyMedium;
  }
  return fonts.bodyRegular;
}

const styles = StyleSheet.create({
  base: {
    letterSpacing: 0,
  },
});

const sizeStyle = {
  caption: typography.caption,
  small: typography.small,
  body: typography.body,
  title: typography.title,
  headline: typography.headline,
  display: typography.display,
};
