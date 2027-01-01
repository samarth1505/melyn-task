import type { ReactNode } from 'react';
import Animated, {
  Easing,
  useReducedMotion,
  withDelay,
  withTiming,
  type EntryAnimationsValues,
} from 'react-native-reanimated';

import { motion } from '@/shared/theme/tokens';

export interface FirstLoadEntranceProps {
  /**
   * Position in the first screenful, used to stagger. Leave undefined for no animation
   * (pagination, refresh, rows outside the first screenful).
   */
  index?: number;
  children: ReactNode;
}

/**
 * Fade plus an 8 pt rise, staggered by `index` (CR §5.5). Reanimated plays `entering` only
 * when the view mounts, so callers decide whether to pass `index` at all. Skipped under OS
 * Reduce Motion. Ease-out only.
 */
export function FirstLoadEntrance({ index, children }: FirstLoadEntranceProps) {
  const reduceMotion = useReducedMotion();
  if (index === undefined || reduceMotion) return <>{children}</>;

  const delay = index * motion.stagger;
  const entering = (values: EntryAnimationsValues) => {
    'worklet';
    const config = { duration: motion.entrance, easing: Easing.bezier(...motion.easeOut) };
    return {
      initialValues: { opacity: 0, originY: values.targetOriginY + motion.rise },
      animations: {
        opacity: withDelay(delay, withTiming(1, config)),
        originY: withDelay(delay, withTiming(values.targetOriginY, config)),
      },
    };
  };
  return <Animated.View entering={entering}>{children}</Animated.View>;
}
