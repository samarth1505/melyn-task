import { Pressable, ScrollView, Text, View } from 'react-native';

import { CATEGORY_FILTER_ORDER, CATEGORY_LABELS } from '@/features/notices/model/categories';
import type { CategoryFilter } from '@/features/notices/model/types';

import { formatBadgeCount, type UnreadCounts } from '../lib/unread';

export interface CategoryChipsProps {
  selected: CategoryFilter;
  counts: UnreadCounts;
  onSelect: (category: CategoryFilter) => void;
}

/** Filter chips with unread badges (hidden at 0, capped at "99+"). */
export function CategoryChips({ selected, counts, onSelect }: CategoryChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2 px-4"
      accessibilityRole="tablist"
    >
      {CATEGORY_FILTER_ORDER.map((category) => {
        const isSelected = category === selected;
        const count = counts[category];
        const badge = formatBadgeCount(count);
        const label = CATEGORY_LABELS[category];
        return (
          <Pressable
            key={category}
            accessibilityRole="button"
            accessibilityLabel={badge ? `${label}, ${count} unread` : label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(category)}
            className={[
              'min-h-touch flex-row items-center gap-1.5 rounded-full border px-4 active:opacity-70',
              isSelected ? 'border-primary bg-primary' : 'border-border bg-surface',
            ].join(' ')}
          >
            <Text
              className={[
                'text-sm font-semibold',
                isSelected ? 'text-on-primary' : 'text-text',
              ].join(' ')}
            >
              {label}
            </Text>
            {badge ? (
              <View className="min-w-5 items-center rounded-full bg-danger px-1.5 py-0.5">
                <Text className="text-xs font-bold text-on-primary">{badge}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
