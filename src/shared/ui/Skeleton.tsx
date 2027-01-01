import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { ViewProps } from 'react-native';

import { motion } from '@/shared/theme/tokens';

export interface SkeletonProps extends ViewProps {
  className?: string;
}

const EASE_OUT = Easing.bezier(...motion.easeOut);
const DIM = 0.55;

/**
 * A neutral placeholder block for loading states, with a gentle slow pulse (CR §5.5; no
 * gradient sweep). It stops by itself when the skeleton unmounts as content shows, and
 * stays still under OS Reduce Motion. Hidden from screen readers (the container should
 * expose a single "Loading" label instead).
 */
export function Skeleton({ className, style, ...rest }: SkeletonProps) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      opacity.set(1);
      return;
    }
    opacity.set(
      withRepeat(
        withSequence(
          withTiming(DIM, { duration: motion.shimmer / 2, easing: EASE_OUT }),
          withTiming(1, { duration: motion.shimmer / 2, easing: EASE_OUT }),
        ),
        -1,
      ),
    );
  }, [reduceMotion, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={['rounded-md bg-surface-muted', className ?? ''].filter(Boolean).join(' ')}
      style={[style, animatedStyle]}
      {...rest}
    />
  );
}
