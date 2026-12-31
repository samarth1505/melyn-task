import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { categoryLabel } from '@/features/notices/model/categories';
import type { Notice } from '@/features/notices/model/types';
import { useIsRead } from '@/features/notices/state/readStore';
import { formatDate } from '@/shared/utils/formatDate';
import { Tag } from '@/shared/ui/Tag';

export interface NoticeRowProps {
  notice: Notice;
  onPress: (id: string) => void;
}

/** Spoken label, e.g. "High priority, unread, Emergency: {title}, Dec 27, 2026, expired". */
export function noticeRowLabel(notice: Notice, isRead: boolean): string {
  return [
    notice.priority === 'high' ? 'High priority' : null,
    isRead ? 'read' : 'unread',
    `${categoryLabel(notice.category)}: ${notice.title}`,
    formatDate(notice.publishedAt),
    notice.isExpired ? 'expired' : null,
  ]
    .filter(Boolean)
    .join(', ');
}

/**
 * One list row. Subscribes to its own read flag, so marking one notice re-renders one row.
 * Priority and read state are shown with a border + tag and dot + weight, not colour alone.
 */
export const NoticeRow = memo(function NoticeRow({ notice, onPress }: NoticeRowProps) {
  const isRead = useIsRead(notice.id);
  const isHigh = notice.priority === 'high';
  const dimmed = isRead || notice.isExpired;
  const hasPreview = notice.body.trim() !== '';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={noticeRowLabel(notice, isRead)}
      onPress={() => onPress(notice.id)}
      className={[
        'mx-4 mb-2 min-h-touch rounded-md border border-l-4 border-border bg-surface px-3 py-3 active:opacity-70',
        isHigh ? 'border-l-accent' : 'border-l-border',
      ].join(' ')}
    >
      <View className="flex-row items-start gap-2">
        {isRead ? null : <View className="mt-2 h-2.5 w-2.5 rounded-full bg-unread" />}
        <Text
          numberOfLines={2}
          className={[
            'flex-1 text-base',
            isRead ? 'font-normal' : 'font-semibold',
            dimmed ? 'text-muted' : 'text-text',
          ].join(' ')}
        >
          {notice.title}
        </Text>
      </View>
      {hasPreview ? (
        <Text numberOfLines={2} className="mt-1 text-sm text-muted">
          {notice.body}
        </Text>
      ) : null}
      <Text className="mt-1 text-xs text-muted">
        {[categoryLabel(notice.category), notice.department, formatDate(notice.publishedAt)].join(
          ' · ',
        )}
      </Text>
      {isHigh || notice.isExpired ? (
        <View className="mt-2 flex-row gap-2">
          {isHigh ? <Tag label="High priority" tone="accent" /> : null}
          {notice.isExpired ? <Tag label="Expired" tone="muted" /> : null}
        </View>
      ) : null}
    </Pressable>
  );
});
