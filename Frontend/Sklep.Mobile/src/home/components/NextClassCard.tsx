import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { Badge } from '@/design/components/Badge';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { formatClockTime, formatMeetingDate, formatMeetingTiming } from '@/home/homeFormat';
import type { PortalScheduleMeetingItem } from '@/schedule/portalScheduleApi';

type NextClassCardProps = {
  meeting: PortalScheduleMeetingItem;
  onPress: () => void;
};

/** Featured next-class card: kicker, hour and a live rail when the lesson is on. */
export function NextClassCard({ meeting, onPress }: NextClassCardProps) {
  const timing = formatMeetingTiming(meeting.startAt, meeting.endAt);
  const place = [meeting.courseDeliveryFormName, meeting.roomName, meeting.lecturerFullName]
    .filter(Boolean)
    .join(' · ');
  const kicker = timing.isNow ? 'Teraz' : 'Następne';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${kicker} zajęcia: ${meeting.courseTitle}`}
      android_ripple={{ color: colors.primarySoft, foreground: true }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        timing.isNow ? styles.cardNow : null,
        pressed ? styles.pressed : null,
      ]}
    >
      <View style={[styles.rail, timing.isNow ? styles.railNow : null]} />

      <View style={[styles.iconWrap, timing.isNow ? styles.iconWrapNow : null]}>
        <Ionicons
          color={timing.isNow ? colors.accent : colors.accentAlt}
          name={timing.isNow ? 'play' : 'time-outline'}
          size={18}
        />
      </View>

      <View style={styles.body}>
        <AppText size="caption" weight="bold" style={timing.isNow ? styles.kickerNow : styles.kicker}>
          {kicker}
        </AppText>
        {timing.label && timing.label !== 'Trwa teraz' ? (
          <Badge label={timing.label} tone={timing.isNow ? 'accent' : 'info'} />
        ) : null}
        <AppText weight="semibold" numberOfLines={2}>
          {meeting.courseTitle}
        </AppText>
        {place ? (
          <AppText size="small" tone="muted" numberOfLines={1}>
            {place}
          </AppText>
        ) : null}
      </View>

      <View style={styles.time}>
        <AppText size="headline" weight="bold" variant="display">
          {formatClockTime(meeting.startAt)}
        </AppText>
        <AppText size="caption" tone="muted" numberOfLines={1}>
          {formatMeetingDate(meeting.startAt)}
        </AppText>
      </View>
      <Ionicons color={colors.borderStrong} name="chevron-forward" size={16} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    overflow: 'hidden',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    ...shadows.card,
  },
  cardNow: {
    backgroundColor: colors.accentSoft,
    borderColor: 'rgba(233, 30, 140, 0.28)',
  },
  pressed: {
    borderColor: colors.accentAltBorder,
  },
  rail: {
    backgroundColor: colors.accentAlt,
    bottom: 0,
    left: 0,
    position: 'absolute',
    top: 0,
    width: 5,
  },
  railNow: {
    backgroundColor: colors.accent,
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: colors.accentAltSoft,
    borderRadius: radii.md,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  iconWrapNow: {
    backgroundColor: colors.surface,
  },
  body: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  kicker: {
    color: colors.accentAltDark,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  kickerNow: {
    color: colors.accent,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  time: {
    alignItems: 'flex-end',
    gap: 2,
  },
});
