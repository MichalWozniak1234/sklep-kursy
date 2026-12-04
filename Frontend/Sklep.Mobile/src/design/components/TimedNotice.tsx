import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

import { InlineNotice } from '@/design/components/InlineNotice';
import { motion } from '@/design/theme';

const DEFAULT_VISIBLE_MS = 5000;

type TimedNoticeProps = {
  title: string;
  description?: string;
  tone?: 'info' | 'success' | 'warning' | 'danger';
  /** How long the notice stays fully visible before it fades out. */
  visibleMs?: number;
  onDismiss: () => void;
};

/** Notice for one-off events: fades in, waits, fades out and reports that it is gone. */
export function TimedNotice({
  title,
  description,
  tone,
  visibleMs = DEFAULT_VISIBLE_MS,
  onDismiss,
}: TimedNoticeProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    opacity.setValue(0);

    const animation = Animated.sequence([
      Animated.timing(opacity, {
        toValue: 1,
        duration: motion.enterDuration,
        useNativeDriver: true,
      }),
      Animated.delay(visibleMs),
      Animated.timing(opacity, {
        toValue: 0,
        duration: motion.enterDuration,
        useNativeDriver: true,
      }),
    ]);

    animation.start(({ finished }) => {
      if (finished) {
        dismissRef.current();
      }
    });

    return () => animation.stop();
  }, [description, opacity, title, visibleMs]);

  return (
    <Animated.View style={{ opacity }}>
      <InlineNotice tone={tone} title={title} description={description} />
    </Animated.View>
  );
}
