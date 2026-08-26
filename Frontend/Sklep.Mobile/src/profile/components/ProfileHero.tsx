import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';

type ProfileHeroProps = {
  initials?: string;
  caption?: string;
  name: string;
  email?: string;
  extra?: string;
  description?: string;
};

export function ProfileHero({ initials, caption, name, email, extra, description }: ProfileHeroProps) {
  return (
    <View style={styles.hero}>
      <View style={[styles.glow, styles.glowPink]} />
      <View style={[styles.glow, styles.glowCyan]} />

      <View style={styles.row}>
        <View style={styles.avatar}>
          {initials ? (
            <AppText size="title" weight="bold" tone="onAccent" variant="body">
              {initials}
            </AppText>
          ) : (
            <Ionicons color={colors.textOnAccent} name="person-outline" size={26} />
          )}
        </View>

        <View style={styles.identity}>
          {caption ? (
            <AppText size="caption" weight="semibold" style={styles.caption}>
              {caption}
            </AppText>
          ) : null}
          <AppText size="headline" weight="bold" variant="display" numberOfLines={2} style={styles.name}>
            {name}
          </AppText>
          {email ? (
            <AppText size="small" numberOfLines={1} selectable style={styles.email}>
              {email}
            </AppText>
          ) : null}
          {extra ? (
            <AppText size="small" numberOfLines={1} selectable style={styles.extra}>
              {extra}
            </AppText>
          ) : null}
          {description ? <AppText style={styles.description}>{description}</AppText> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    overflow: 'hidden',
    padding: spacing.xl,
    ...shadows.card,
  },
  glow: {
    borderRadius: radii.pill,
    position: 'absolute',
  },
  glowPink: {
    backgroundColor: colors.accent,
    height: 150,
    left: -50,
    opacity: 0.28,
    top: -70,
    width: 150,
  },
  glowCyan: {
    backgroundColor: colors.accentAlt,
    bottom: -70,
    height: 160,
    opacity: 0.35,
    right: -40,
    width: 160,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.lg,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: radii.lg,
    borderWidth: 1,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  identity: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  caption: {
    color: 'rgba(255, 255, 255, 0.62)',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  name: {
    color: colors.textOnAccent,
  },
  email: {
    color: 'rgba(255, 255, 255, 0.86)',
  },
  extra: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  description: {
    color: 'rgba(255, 255, 255, 0.78)',
    marginTop: spacing.xs,
  },
});
