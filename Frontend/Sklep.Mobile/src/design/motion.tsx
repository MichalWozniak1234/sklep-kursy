import { PropsWithChildren, useEffect, useRef } from 'react';
import { Animated, StyleProp, ViewStyle } from 'react-native';

import { motion } from '@/design/theme';

type FadeSlideInProps = PropsWithChildren<{
  delay?: number;
  style?: StyleProp<ViewStyle>;
  /** When false, only fades in — safer around chips/buttons that must not visually scale. */
  slide?: boolean;
}>;

export function FadeSlideIn({ children, delay = 0, style, slide = true }: FadeSlideInProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(slide ? 10 : 0)).current;

  useEffect(() => {
    const animations = [
      Animated.timing(opacity, {
        toValue: 1,
        duration: motion.enterDuration,
        delay,
        useNativeDriver: true,
      }),
    ];

    if (slide) {
      animations.push(
        Animated.timing(translateY, {
          toValue: 0,
          duration: motion.enterDuration,
          delay,
          useNativeDriver: true,
        }),
      );
    }

    const animation = Animated.parallel(animations);
    animation.start();
    return () => animation.stop();
  }, [delay, opacity, slide, translateY]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: slide ? [{ translateY }] : undefined,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
