import { ScrollView, View } from 'react-native';

import { CATEGORY_FILTER_ORDER, CATEGORY_LABELS } from '@/features/notices/model/categories';
import type { CategoryFilter } from '@/features/notices/model/types';
import { AppText } from '@/shared/ui/AppText';
import { PressableScale } from '@/shared/ui/PressableScale';

import { formatBadgeCount, type UnreadCounts } from '../lib/unread';

export interface CategoryChipsProps {
  selected: CategoryFilter;
  counts: UnreadCounts;
  onSelect: (category: CategoryFilter) => void;
}

/**
 * Filter chips: pills on `surfaceMuted`, the selected one filled teal. The unread count is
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
        const isSelected = category === selected;
        const count = counts[category];
        const badge = formatBadgeCount(count);
        const label = CATEGORY_LABELS[category];
        return (
          <PressableScale
            key={category}
            accessibilityRole="tab"
            accessibilityLabel={badge ? `${label}, ${count} unread` : label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(category)}
            className={[
              'min-h-touch flex-row items-center gap-1.5 rounded-full px-4',
              isSelected ? 'bg-primary' : 'bg-surface-muted active:bg-surface-muted-pressed',
            ].join(' ')}
          >
            <AppText
              variant="meta"
              className={['font-semibold', isSelected ? 'text-on-primary' : 'text-text'].join(' ')}
            >
              {label}
            </AppText>
            {badge ? (
              <View>
                <AppText
                  variant="caption"
                  className={isSelected ? 'text-on-primary' : 'text-muted'}
                >
                  {badge}
                </AppText>
              </View>
            ) : null}
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}
