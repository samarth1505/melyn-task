import type { Ref } from 'react';
import { Pressable, type PressableProps, type View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '@/shared/theme/tokens';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const EASE_OUT = Easing.bezier(...motion.easeOut);

export interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  className?: string;
  /** Host view, e.g. to move screen-reader focus back to this button. */
  ref?: Ref<View>;
  /** Static styles only (e.g. a shadow); the scale is layered on top. */
  style?: ViewStyle;
}

/**
 * Pressable with the shared press feedback (CR §5.5): scale to ~0.98 over ~120 ms,
 * ease-out. The scale is skipped entirely under OS Reduce Motion; callers still get a
 * tone change through `active:` classes.
 */
export function PressableScale({
  onPressIn,
  onPressOut,
  style,
  ref,
  ...rest
}: PressableScaleProps) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const animateTo = (value: number) => {
    if (reduceMotion) return;
    // `.set()` (not `.value =`) keeps the React Compiler's immutability lint happy.
    scale.set(withTiming(value, { duration: motion.press, easing: EASE_OUT }));
  };

  return (
    <AnimatedPressable
      // Reanimated types the animated Pressable's ref as its own wrapper; at runtime it is the host view.
      ref={ref as never}
      onPressIn={(e) => {
        animateTo(motion.pressScale);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        animateTo(1);
        onPressOut?.(e);
      }}
      style={[style, animatedStyle]}
      {...rest}
    />
  );
}
