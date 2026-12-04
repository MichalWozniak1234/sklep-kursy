import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';

export type HeroStat = {
  id: string;
  label: string;
  value: string | number;
  onPress?: () => void;
};

type HomeHeroProps = {
  dateLabel: string;
  greetingLead: string;
  greetingName?: string | null;
  caption?: string;
  stats?: HeroStat[];
  footer?: ReactNode;
  daytime?: boolean;
};

/** Dark opening card: the one place on Home with brand colour, so the eye has a starting point. */
export function HomeHero({
  dateLabel,
  greetingLead,
  greetingName,
  caption,
  stats,
  footer,
  daytime = true,
}: HomeHeroProps) {
  return (
    <View style={styles.hero}>
      <LinearGradient
        colors={[colors.primary, colors.primaryMid, '#1c3254']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.glow, styles.glowCyan]} />
      <View style={[styles.glow, styles.glowPink]} />
      <View style={styles.sheen} />

      <View style={styles.topRow}>
        <View style={styles.intro}>
          <AppText size="caption" weight="semibold" style={styles.date}>
            {dateLabel}
          </AppText>
          <AppText
            accessibilityLabel={
              greetingName ? `${greetingLead}, ${greetingName}` : greetingLead
            }
            size="headline"
            weight="bold"
            variant="display"
            style={styles.greeting}
          >
            {greetingName ? `${greetingLead}, ${greetingName}` : greetingLead}
          </AppText>
          {caption ? <AppText style={styles.caption}>{caption}</AppText> : null}
        </View>

        <View
          accessibilityLabel={daytime ? 'Dzień' : 'Wieczór'}
          style={styles.dayIcon}
        >
          <Ionicons
            color={daytime ? colors.accentAlt : 'rgba(255, 255, 255, 0.92)'}
            name={daytime ? 'sunny' : 'moon'}
            size={26}
          />
        </View>
      </View>

      {stats && stats.length > 0 ? (
        <View style={styles.stats}>
          {stats.map((stat, index) => (
            <Fragment key={stat.id}>
              {index > 0 ? <View style={styles.statDivider} /> : null}
              <Pressable
                accessibilityRole={stat.onPress ? 'button' : undefined}
                accessibilityLabel={`${stat.label}: ${stat.value}`}
                disabled={!stat.onPress}
                onPress={stat.onPress}
                style={({ pressed }) => [
                  styles.stat,
                  pressed && stat.onPress ? styles.statPressed : null,
                ]}
              >
                <AppText
                  size="headline"
                  weight="bold"
                  variant="display"
                  numberOfLines={1}
                  style={styles.statValue}
                >
                  {stat.value}
                </AppText>
                <AppText size="caption" weight="semibold" style={styles.statLabel}>
                  {stat.label}
                </AppText>
              </Pressable>
            </Fragment>
          ))}
        </View>
      ) : null}

      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    gap: spacing.lg,
    overflow: 'hidden',
    padding: spacing.xl,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.32,
    shadowRadius: 24,
    elevation: 8,
  },
  glow: {
    borderRadius: radii.pill,
    position: 'absolute',
  },
  glowCyan: {
    backgroundColor: 'rgba(0, 174, 239, 0.42)',
    height: 210,
    right: -70,
    top: -90,
    width: 210,
  },
  glowPink: {
    backgroundColor: 'rgba(233, 30, 140, 0.34)',
    bottom: -80,
    height: 180,
    left: -60,
    width: 180,
  },
  sheen: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    height: 280,
    position: 'absolute',
    right: 28,
    top: -90,
    transform: [{ rotate: '24deg' }],
    width: 72,
  },
  topRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
  },
  intro: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  date: {
    color: colors.accent,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  greeting: {
    color: colors.textOnAccent,
  },
  caption: {
    color: 'rgba(255, 255, 255, 0.78)',
    marginTop: 2,
  },
  dayIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: radii.lg,
    borderWidth: 1,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  stats: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  stat: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
  },
  statPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  statValue: {
    color: colors.textOnAccent,
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  statDivider: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    width: StyleSheet.hairlineWidth,
  },
  footer: {
    gap: spacing.sm,
  },
});
