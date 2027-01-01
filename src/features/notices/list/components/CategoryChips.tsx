import { ScrollView } from 'react-native';
import Animated, {
  FadeIn,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
} from 'react-native-reanimated';

import { CATEGORY_FILTER_ORDER, CATEGORY_LABELS } from '@/features/notices/model/categories';
import type { CategoryFilter } from '@/features/notices/model/types';
import { colors, motion } from '@/shared/theme/tokens';
import { PressableScale } from '@/shared/ui/PressableScale';
import { useEasedProgress } from '@/shared/ui/useEasedProgress';

import { formatBadgeCount, type UnreadCounts } from '../lib/unread';

export interface CategoryChipsProps {
  selected: CategoryFilter;
  counts: UnreadCounts;
  onSelect: (category: CategoryFilter) => void;
}

interface ChipProps {
  label: string;
  badge: string | null;
  count: number;
  isSelected: boolean;
  onPress: () => void;
}

/** One pill: the teal highlight fades in/out and the text colour eases with it (~180 ms). */
function Chip({ label, badge, count, isSelected, onPress }: ChipProps) {
  const reduceMotion = useReducedMotion();
  const progress = useEasedProgress(isSelected, motion.chip);
  const highlightStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(progress.get(), [0, 1], [colors.text, colors.onPrimary]),
  }));
  const countStyle = useAnimatedStyle(() => ({
    color: interpolateColor(progress.get(), [0, 1], [colors.muted, colors.onPrimary]),
  }));

  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityLabel={badge ? `${label}, ${count} unread` : label}
      accessibilityState={{ selected: isSelected }}
      onPress={onPress}
      className={`min-h-touch flex-row items-center gap-1.5 overflow-hidden rounded-full border bg-surface px-4 active:bg-surface-muted ${isSelected ? 'border-primary' : 'border-edge'}`}
    >
      <Animated.View
        pointerEvents="none"
        style={highlightStyle}
        className="absolute inset-0 rounded-full bg-primary"
      />
      <Animated.Text style={labelStyle} className="text-meta font-semibold">
        {label}
      </Animated.Text>
      {badge ? (
        // A changed count remounts this view, so the new number fades in (not under
        // Reduce Motion).
        <Animated.View
          key={badge}
          entering={reduceMotion ? undefined : FadeIn.duration(motion.chip)}
        >
          <Animated.Text style={countStyle} className="text-caption font-regular">
            {badge}
          </Animated.Text>
        </Animated.View>
      ) : null}
    </PressableScale>
  );
}

/**
 * Filter chips: white pills with a 1 px edge, the selected one filled teal. The unread count is
 * a quiet number inside the chip (hidden at 0, capped at "99+"); there is no red badge.
 */
export function CategoryChips({ selected, counts, onSelect }: CategoryChipsProps) {
  return (
    <ScrollView
      horizontal
      className="grow-0"
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2 px-gutter"
      accessibilityRole="tablist"
    >
      {CATEGORY_FILTER_ORDER.map((category) => {
        const count = counts[category];
        return (
          <Chip
            key={category}
            label={CATEGORY_LABELS[category]}
            badge={formatBadgeCount(count)}
            count={count}
            isSelected={category === selected}
            onPress={() => onSelect(category)}
          />
        );
      })}
    </ScrollView>
  );
}
