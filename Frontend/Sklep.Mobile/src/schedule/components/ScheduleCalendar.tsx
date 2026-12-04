import { Ionicons } from '@expo/vector-icons';
import { memo, forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing, typography } from '@/design/theme';
import {
  WEEKDAY_SHORT,
  addDays,
  addMonthsUtc,
  calendarDayUtc,
  getMonthGridWeeks,
  startOfMonthUtc,
  startOfWeekUtc,
  utcDateKey,
  weekdayIndexMondayFirst,
} from '@/utils/dates';

const DAY_ROW_H = 44;
const WEEKDAY_ROW_H = 24;
const HANDLE_H = 40;
const MONTH_ROWS = 6;
const AXIS_LOCK = 8;
const RANGE = (MONTH_ROWS - 1) * DAY_ROW_H;
const SLIDE_MS = 180;
const TAP_MS = 160;
const EXPAND_MS = 200;
const SLIDE_EASE = Easing.out(Easing.cubic);

export type ScheduleCalendarHandle = {
  shift: (offset: number) => void;
};

type ScheduleCalendarProps = {
  selectedDate: Date;
  monthExpanded: boolean;
  daysWithMeetings: Set<string>;
  onSelectDate: (date: Date) => void;
  onExpandedChange: (expanded: boolean) => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function sameMonth(a: Date, b: Date) {
  return a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear();
}

function weekIndexForDate(weeks: Date[][], date: Date) {
  const key = utcDateKey(date);
  const index = weeks.findIndex((week) => week.some((day) => utcDateKey(day) === key));
  return index < 0 ? 0 : index;
}

function markerPos(date: Date, pageWidth: number) {
  const col = weekdayIndexMondayFirst(date);
  const weeks = getMonthGridWeeks(date);
  const row = weekIndexForDate(weeks, date);
  return {
    x: (pageWidth / 7) * col,
    y: row * DAY_ROW_H,
  };
}

const DayCell = memo(function DayCell({
  day,
  selected,
  today,
  outside,
  hasMeetings,
  onSelect,
}: {
  day: Date;
  selected: boolean;
  today: boolean;
  outside: boolean;
  hasMeetings: boolean;
  onSelect: (date: Date) => void;
}) {
  const weekday = WEEKDAY_SHORT[(day.getUTCDay() + 6) % 7];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${weekday} ${day.getUTCDate()}${hasMeetings ? ', są zajęcia' : ''}`}
      android_ripple={undefined}
      unstable_pressDelay={80}
      onPress={() => onSelect(day)}
      style={({ pressed }) => [
        styles.day,
        today && !selected ? styles.dayToday : null,
        pressed ? styles.dayPressed : null,
      ]}
    >
      <Text
        style={[
          styles.dayNumber,
          { color: outside ? colors.textMuted : colors.textPrimary },
          today ? styles.dayNumberStrong : null,
        ]}
      >
        {day.getUTCDate()}
      </Text>
      <View style={styles.dotSlot}>
        {hasMeetings ? (
          <View style={[styles.dot, outside ? styles.dotMuted : styles.dotActive]} />
        ) : null}
      </View>
    </Pressable>
  );
});

const WeekRow = memo(function WeekRow({
  monday,
  selectedKey,
  todayKey,
  daysWithMeetings,
  onSelectDate,
}: {
  monday: Date;
  selectedKey: string;
  todayKey: string;
  daysWithMeetings: Set<string>;
  onSelectDate: (date: Date) => void;
}) {
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(monday, index)), [monday]);

  return (
    <View style={styles.row}>
      {days.map((day) => {
        const key = utcDateKey(day);
        return (
          <DayCell
            key={key}
            day={day}
            hasMeetings={daysWithMeetings.has(key)}
            outside={false}
            selected={key === selectedKey}
            today={key === todayKey}
            onSelect={onSelectDate}
          />
        );
      })}
    </View>
  );
});

const MonthGrid = memo(function MonthGrid({
  monthDate,
  selectedKey,
  selectedDate,
  todayKey,
  daysWithMeetings,
  progress,
  onSelectDate,
}: {
  monthDate: Date;
  selectedKey: string;
  selectedDate: Date;
  todayKey: string;
  daysWithMeetings: Set<string>;
  progress: Animated.Value;
  onSelectDate: (date: Date) => void;
}) {
  const weeks = useMemo(() => getMonthGridWeeks(monthDate), [monthDate]);
  const visibleMonth = monthDate.getUTCMonth();
  const visibleYear = monthDate.getUTCFullYear();
  const selectedWeek = weekIndexForDate(weeks, selectedDate);
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-selectedWeek * DAY_ROW_H, 0],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View style={{ transform: [{ translateY }] }}>
      {weeks.map((week) => (
        <View key={utcDateKey(week[0])} style={styles.row}>
          {week.map((day) => {
            const key = utcDateKey(day);
            const outside = day.getUTCMonth() !== visibleMonth || day.getUTCFullYear() !== visibleYear;
            return (
              <DayCell
                key={key}
                day={day}
                hasMeetings={daysWithMeetings.has(key)}
                outside={outside}
                selected={!outside && key === selectedKey}
                today={key === todayKey}
                onSelect={onSelectDate}
              />
            );
          })}
        </View>
      ))}
    </Animated.View>
  );
});

export const ScheduleCalendar = forwardRef<ScheduleCalendarHandle, ScheduleCalendarProps>(function ScheduleCalendar(
  { selectedDate, monthExpanded, daysWithMeetings, onSelectDate, onExpandedChange },
  ref,
) {
  const todayKey = utcDateKey(calendarDayUtc());
  const selectedKey = utcDateKey(selectedDate);
  const [pageWidth, setPageWidth] = useState(0);
  const [showMonthPager, setShowMonthPager] = useState(monthExpanded);
  const progress = useRef(new Animated.Value(monthExpanded ? 1 : 0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const dragX = useRef(new Animated.Value(0)).current;
  const markerX = useRef(new Animated.Value(0)).current;
  const markerYBase = useRef(new Animated.Value(0)).current;
  const overlayX = useRef(Animated.add(dragX, markerX)).current;
  const overlayY = useRef(Animated.multiply(progress, markerYBase)).current;
  const progressValue = useRef(monthExpanded ? 1 : 0);
  const expandedRef = useRef(monthExpanded);
  const selectedDateRef = useRef(selectedDate);
  const axisRef = useRef<'x' | 'y' | null>(null);
  const startProgressRef = useRef(monthExpanded ? 1 : 0);
  const shiftingRef = useRef(false);
  const pendingDateRef = useRef<Date | null>(null);
  const pageWidthRef = useRef(0);
  const overlayReadyRef = useRef(false);
  const markerAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const callbacksRef = useRef({ onExpandedChange, onSelectDate });
  selectedDateRef.current = selectedDate;
  callbacksRef.current = { onExpandedChange, onSelectDate };

  const currentMonday = useMemo(() => startOfWeekUtc(selectedDate), [selectedDate]);
  const prevMonday = useMemo(() => addDays(currentMonday, -7), [currentMonday]);
  const nextMonday = useMemo(() => addDays(currentMonday, 7), [currentMonday]);
  const currentMonth = useMemo(() => startOfMonthUtc(selectedDate), [selectedDate]);
  const prevMonth = useMemo(() => addMonthsUtc(currentMonth, -1), [currentMonth]);
  const nextMonth = useMemo(() => addMonthsUtc(currentMonth, 1), [currentMonth]);

  const weeksHeight = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [DAY_ROW_H, MONTH_ROWS * DAY_ROW_H],
    extrapolate: 'clamp',
  });

  const resetPager = () => {
    translateX.setValue(0);
    dragX.setValue(0);
  };

  const snapMarker = (date: Date, width = pageWidthRef.current) => {
    if (width <= 0) {
      return;
    }
    const next = markerPos(date, width);
    markerAnimRef.current?.stop();
    markerX.setValue(next.x);
    markerYBase.setValue(next.y);
  };

  const slidePager = (toValue: number, duration: number, onEnd?: (finished: boolean) => void) => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue,
        duration,
        easing: SLIDE_EASE,
        useNativeDriver: true,
      }),
      Animated.timing(dragX, {
        toValue,
        duration,
        easing: SLIDE_EASE,
        useNativeDriver: false,
      }),
    ]).start(({ finished }) => {
      onEnd?.(finished);
    });
  };

  const animateMarker = (date: Date, duration: number, pagerOffset = 0) => {
    const width = pageWidthRef.current;
    if (width <= 0) {
      return;
    }
    const next = markerPos(date, width);
    markerAnimRef.current?.stop();
    markerAnimRef.current = Animated.parallel([
      Animated.timing(markerX, {
        toValue: next.x + pagerOffset,
        duration,
        easing: SLIDE_EASE,
        useNativeDriver: false,
      }),
      Animated.timing(markerYBase, {
        toValue: next.y,
        duration,
        easing: SLIDE_EASE,
        useNativeDriver: false,
      }),
    ]);
    markerAnimRef.current.start();
  };

  const snapExpanded = (expand: boolean) => {
    expandedRef.current = expand;
    progressValue.current = expand ? 1 : 0;
    if (expand) {
      setShowMonthPager(true);
      callbacksRef.current.onExpandedChange(true);
    }
    Animated.timing(progress, {
      toValue: expand ? 1 : 0,
      duration: EXPAND_MS,
      easing: SLIDE_EASE,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (expand || !finished) {
        return;
      }
      setShowMonthPager(false);
      callbacksRef.current.onExpandedChange(false);
    });
  };

  const animateToDate = (next: Date, direction: number, velocity = 0) => {
    const width = pageWidthRef.current;
    if (shiftingRef.current) {
      return;
    }
    if (width <= 0) {
      callbacksRef.current.onSelectDate(next);
      return;
    }

    const duration = Math.max(120, SLIDE_MS - Math.min(60, Math.abs(velocity) * 70));
    shiftingRef.current = true;
    pendingDateRef.current = next;
    animateMarker(next, duration, direction * width);
    slidePager(-direction * width, duration, (finished) => {
      if (!finished || !pendingDateRef.current) {
        pendingDateRef.current = null;
        shiftingRef.current = false;
        snapMarker(selectedDateRef.current);
        slidePager(0, 120);
        return;
      }
      callbacksRef.current.onSelectDate(pendingDateRef.current);
    });
  };

  const shiftWeek = (offset: number, velocity = 0) => {
    if (!offset || shiftingRef.current) {
      return;
    }
    const current = selectedDateRef.current;
    const next = startOfWeekUtc(addDays(startOfWeekUtc(current), offset * 7));
    if (expandedRef.current && sameMonth(current, next)) {
      callbacksRef.current.onSelectDate(next);
      return;
    }
    animateToDate(next, offset, velocity);
  };

  const shiftMonth = (offset: number, velocity = 0) => {
    if (!offset || shiftingRef.current) {
      return;
    }
    const next = startOfMonthUtc(addMonthsUtc(startOfMonthUtc(selectedDateRef.current), offset));
    animateToDate(next, offset, velocity);
  };

  const cancelSwipe = () => {
    slidePager(0, 120);
  };

  const handleSelectDate = (date: Date) => {
    if (shiftingRef.current) {
      return;
    }
    callbacksRef.current.onSelectDate(date);
  };

  const apiRef = useRef({ shiftWeek, shiftMonth, snapExpanded, cancelSwipe });
  apiRef.current = { shiftWeek, shiftMonth, snapExpanded, cancelSwipe };

  useImperativeHandle(ref, () => ({
    shift: (offset) => {
      if (expandedRef.current) {
        apiRef.current.shiftMonth(offset);
        return;
      }
      apiRef.current.shiftWeek(offset);
    },
  }), []);

  useLayoutEffect(() => {
    const width = pageWidthRef.current;
    if (width <= 0) {
      return;
    }

    if (pendingDateRef.current) {
      resetPager();
      snapMarker(selectedDate);
      pendingDateRef.current = null;
      shiftingRef.current = false;
      return;
    }

    if (!overlayReadyRef.current) {
      snapMarker(selectedDate, width);
      overlayReadyRef.current = true;
      return;
    }

    animateMarker(selectedDate, TAP_MS);
  }, [selectedDate]);

  useEffect(() => {
    if (expandedRef.current === monthExpanded) {
      return;
    }
    snapExpanded(monthExpanded);
  }, [monthExpanded]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, gesture) => {
        if (shiftingRef.current) {
          return false;
        }
        const absX = Math.abs(gesture.dx);
        const absY = Math.abs(gesture.dy);
        if (absX < AXIS_LOCK && absY < AXIS_LOCK) {
          return false;
        }
        if (absX > absY * 1.2) {
          return true;
        }
        if (absY > absX * 1.2) {
          if (gesture.dy > 0 && progressValue.current < 0.98) {
            return true;
          }
          if (gesture.dy < 0 && progressValue.current > 0.02) {
            return true;
          }
        }
        return false;
      },
      onMoveShouldSetPanResponder: (_, gesture) => {
        if (shiftingRef.current) {
          return false;
        }
        return Math.abs(gesture.dx) > AXIS_LOCK || Math.abs(gesture.dy) > AXIS_LOCK;
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        axisRef.current = null;
        startProgressRef.current = progressValue.current;
      },
      onPanResponderMove: (_, gesture) => {
        if (!axisRef.current) {
          if (Math.abs(gesture.dx) < AXIS_LOCK && Math.abs(gesture.dy) < AXIS_LOCK) {
            return;
          }
          axisRef.current = Math.abs(gesture.dx) > Math.abs(gesture.dy) ? 'x' : 'y';
        }

        if (axisRef.current === 'y') {
          const next = clamp(startProgressRef.current + gesture.dy / RANGE, 0, 1);
          progressValue.current = next;
          progress.setValue(next);
          return;
        }

        translateX.setValue(gesture.dx);
        dragX.setValue(gesture.dx);
      },
      onPanResponderRelease: (_, gesture) => {
        const axis = axisRef.current;
        axisRef.current = null;

        if (axis === 'y') {
          const shouldExpand =
            gesture.vy > 0.35 ? true : gesture.vy < -0.35 ? false : progressValue.current >= 0.38;
          apiRef.current.snapExpanded(shouldExpand);
          return;
        }

        if (axis === 'x') {
          const width = pageWidthRef.current || 1;
          const goNext = gesture.dx < -width * 0.12 || gesture.vx < -0.3;
          const goPrev = gesture.dx > width * 0.12 || gesture.vx > 0.3;
          const offset = goNext ? 1 : goPrev ? -1 : 0;
          if (!offset) {
            apiRef.current.cancelSwipe();
            return;
          }
          if (expandedRef.current) {
            apiRef.current.shiftMonth(offset, gesture.vx);
          } else {
            apiRef.current.shiftWeek(offset, gesture.vx);
          }
        }
      },
      onPanResponderTerminate: () => {
        axisRef.current = null;
        apiRef.current.snapExpanded(progressValue.current >= 0.38);
        apiRef.current.cancelSwipe();
      },
    }),
  ).current;

  return (
    <View {...panResponder.panHandlers} style={styles.wrap}>
      <View style={[styles.row, { height: WEEKDAY_ROW_H }]}>
        {WEEKDAY_SHORT.map((label) => (
          <View key={label} style={styles.weekdayCell}>
            <Text style={styles.weekdayLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <Animated.View
        onLayout={(event) => {
          const width = event.nativeEvent.layout.width;
          if (width === pageWidthRef.current) {
            return;
          }
          pageWidthRef.current = width;
          snapMarker(selectedDateRef.current, width);
          overlayReadyRef.current = true;
          setPageWidth(width);
        }}
        style={[styles.weeksClip, { height: weeksHeight }]}
      >
        {pageWidth > 0 && !showMonthPager ? (
          <Animated.View
            collapsable={false}
            style={[
              styles.pager,
              {
                width: pageWidth * 3,
                left: -pageWidth,
                transform: [{ translateX }],
              },
            ]}
          >
            <View key={utcDateKey(prevMonday)} style={{ width: pageWidth }}>
              <WeekRow
                daysWithMeetings={daysWithMeetings}
                monday={prevMonday}
                selectedKey={selectedKey}
                todayKey={todayKey}
                onSelectDate={handleSelectDate}
              />
            </View>
            <View key={utcDateKey(currentMonday)} style={{ width: pageWidth }}>
              <WeekRow
                daysWithMeetings={daysWithMeetings}
                monday={currentMonday}
                selectedKey={selectedKey}
                todayKey={todayKey}
                onSelectDate={handleSelectDate}
              />
            </View>
            <View key={utcDateKey(nextMonday)} style={{ width: pageWidth }}>
              <WeekRow
                daysWithMeetings={daysWithMeetings}
                monday={nextMonday}
                selectedKey={selectedKey}
                todayKey={todayKey}
                onSelectDate={handleSelectDate}
              />
            </View>
          </Animated.View>
        ) : null}

        {pageWidth > 0 && showMonthPager ? (
          <Animated.View
            collapsable={false}
            style={[
              styles.pager,
              {
                width: pageWidth * 3,
                left: -pageWidth,
                transform: [{ translateX }],
              },
            ]}
          >
            <View key={utcDateKey(prevMonth)} style={{ width: pageWidth }}>
              <MonthGrid
                daysWithMeetings={daysWithMeetings}
                monthDate={prevMonth}
                progress={progress}
                selectedDate={prevMonth}
                selectedKey={selectedKey}
                todayKey={todayKey}
                onSelectDate={handleSelectDate}
              />
            </View>
            <View key={utcDateKey(currentMonth)} style={{ width: pageWidth }}>
              <MonthGrid
                daysWithMeetings={daysWithMeetings}
                monthDate={currentMonth}
                progress={progress}
                selectedDate={selectedDate}
                selectedKey={selectedKey}
                todayKey={todayKey}
                onSelectDate={handleSelectDate}
              />
            </View>
            <View key={utcDateKey(nextMonth)} style={{ width: pageWidth }}>
              <MonthGrid
                daysWithMeetings={daysWithMeetings}
                monthDate={nextMonth}
                progress={progress}
                selectedDate={nextMonth}
                selectedKey={selectedKey}
                todayKey={todayKey}
                onSelectDate={handleSelectDate}
              />
            </View>
          </Animated.View>
        ) : null}

        {pageWidth > 0 ? (
          <Animated.View
            collapsable={false}
            pointerEvents="none"
            style={[
              styles.selection,
              {
                width: pageWidth / 7,
                height: DAY_ROW_H,
                transform: [{ translateX: overlayX }, { translateY: overlayY }],
              },
            ]}
          >
            <Text style={[styles.dayNumber, styles.dayNumberStrong, styles.selectionLabel]}>
              {selectedDate.getUTCDate()}
            </Text>
            <View style={styles.dotSlot}>
              {daysWithMeetings.has(selectedKey) ? <View style={[styles.dot, styles.dotOnAccent]} /> : null}
            </View>
          </Animated.View>
        ) : null}
      </Animated.View>

      <View accessibilityLabel="Przeciągnij, aby rozsunąć lub zsunąć miesiąc" style={styles.expand}>
        <View style={styles.handle} />
        <View style={styles.expandRow}>
          <Animated.View
            style={{
              transform: [
                {
                  rotate: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '180deg'],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            }}
          >
            <Ionicons color={colors.accentAlt} name="chevron-down" size={16} />
          </Animated.View>
          <Text style={styles.hint}>Przeciągnij</Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.sm,
  },
  row: {
    flexDirection: 'row',
  },
  weekdayCell: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  weekdayLabel: {
    color: colors.textMuted,
    fontFamily: fonts.bodySemiBold,
    fontSize: typography.caption.fontSize,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  weeksClip: {
    overflow: 'hidden',
    width: '100%',
  },
  pager: {
    backgroundColor: 'transparent',
    flexDirection: 'row',
    position: 'absolute',
    top: 0,
    zIndex: 1,
  },
  selection: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    justifyContent: 'flex-start',
    left: 0,
    paddingTop: 6,
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },
  selectionLabel: {
    color: colors.textOnAccent,
  },
  day: {
    alignItems: 'center',
    borderRadius: radii.md,
    flex: 1,
    height: DAY_ROW_H,
    justifyContent: 'flex-start',
    overflow: 'visible',
    paddingTop: 6,
  },
  dayToday: {
    backgroundColor: colors.accentSoft,
  },
  dayPressed: {
    opacity: 0.86,
  },
  dayNumber: {
    fontFamily: fonts.bodySemiBold,
    fontSize: typography.small.fontSize,
    lineHeight: 16,
    textAlign: 'center',
  },
  dayNumberStrong: {
    fontFamily: fonts.bodyBold,
  },
  dotSlot: {
    alignItems: 'center',
    height: 8,
    justifyContent: 'center',
    marginTop: 1,
  },
  dot: {
    borderRadius: 3,
    height: 5,
    width: 5,
  },
  dotActive: {
    backgroundColor: colors.accent,
  },
  dotMuted: {
    backgroundColor: colors.accentAlt,
    opacity: 0.55,
  },
  dotOnAccent: {
    backgroundColor: colors.textOnAccent,
  },
  expand: {
    alignItems: 'center',
    gap: spacing.xs,
    height: HANDLE_H,
    justifyContent: 'center',
  },
  handle: {
    backgroundColor: colors.borderStrong,
    borderRadius: radii.pill,
    height: 5,
    width: 42,
  },
  expandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  hint: {
    color: colors.textSecondary,
    fontFamily: fonts.bodyRegular,
    fontSize: typography.caption.fontSize,
  },
});
