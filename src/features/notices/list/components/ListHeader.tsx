import { View } from 'react-native';

import type { CategoryFilter } from '@/features/notices/model/types';
import { AppText } from '@/shared/ui/AppText';
import { HeaderActions } from '@/shared/ui/HeaderActions';

import { MarkAllReadButton } from './MarkAllReadButton';

export interface ListHeaderProps {
  category: CategoryFilter;
  unreadCount: number;
  onMarkAllRead: () => void;
}

/**
 * Fixed in-screen header (the stock header is hidden on this screen): a large title, a
 * one-line unread summary with a quiet "Mark all as read" beside it, and compact
 * Stats / Log out actions. The summary follows the selected category, like Mark all.
 */
export function ListHeader({ category, unreadCount, onMarkAllRead }: ListHeaderProps) {
  const summary = unreadCount === 0 ? "You're all caught up" : `${unreadCount} unread`;
  return (
    <View className="px-gutter pb-2 pt-2">
      <View className="flex-row items-center justify-between">
        <AppText variant="title" accessibilityRole="header">
          Notices
        </AppText>
        <HeaderActions />
      </View>
      {/* Wraps at the largest text sizes so the summary and the action never squeeze. */}
      <View className="flex-row flex-wrap items-center justify-between">
        <AppText variant="meta" className="shrink">
          {summary}
        </AppText>
        <MarkAllReadButton category={category} unreadCount={unreadCount} onPress={onMarkAllRead} />
      </View>
    </View>
  );
}
