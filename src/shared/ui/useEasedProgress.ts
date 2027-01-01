import { useEffect } from 'react';
import {
  Easing,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { motion } from '@/shared/theme/tokens';

const EASE_OUT = Easing.bezier(...motion.easeOut);

/**
 * A 0 → 1 progress value that eases (ease-out, `duration` ms) toward `on ? 1 : 0` whenever
 * `on` changes. Starts at its target, so first render never animates. Under OS Reduce
 * Motion the value jumps straight to the target.
 */
export function useEasedProgress(on: boolean, duration: number): SharedValue<number> {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(on ? 1 : 0);

  useEffect(() => {
    const target = on ? 1 : 0;
    progress.set(reduceMotion ? target : withTiming(target, { duration, easing: EASE_OUT }));
  }, [on, duration, reduceMotion, progress]);

  return progress;
}
