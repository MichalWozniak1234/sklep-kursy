import { Text, TextProps, StyleSheet } from 'react-native';

import { colors } from '@/design/theme';

type AppTextProps = TextProps & {
  tone?: 'primary' | 'secondary' | 'muted' | 'accent';
  size?: 'body' | 'small' | 'title' | 'headline';
  weight?: 'regular' | 'bold';
};

const toneColor = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  accent: colors.accent,
};

export function AppText({
  children,
  style,
  tone = 'primary',
  size = 'body',
  weight = 'regular',
  ...props
}: AppTextProps) {
  return (
    <Text
      {...props}
      style={[
        styles.base,
        sizeStyle[size],
        { color: toneColor[tone], fontWeight: weight === 'bold' ? '700' : '400' },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    letterSpacing: 0,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  small: {
    fontSize: 13,
    lineHeight: 18,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
  },
  headline: {
    fontSize: 28,
    lineHeight: 34,
  },
});

const sizeStyle = {
  body: styles.body,
  small: styles.small,
  title: styles.title,
  headline: styles.headline,
};
