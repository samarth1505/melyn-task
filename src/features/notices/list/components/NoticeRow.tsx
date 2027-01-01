import { memo } from 'react';
import { View } from 'react-native';

import { categoryLabel } from '@/features/notices/model/categories';
import type { Notice } from '@/features/notices/model/types';
import { useIsRead } from '@/features/notices/state/readStore';
import { shadows } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { PressableScale } from '@/shared/ui/PressableScale';
import { Tag } from '@/shared/ui/Tag';
import { formatDate, formatNoticeDate } from '@/shared/utils/formatDate';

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
 * One list row (CR §5.1). Subscribes to its own read flag, so marking one notice re-renders
 * one row. One marker set per row: high priority is a tag with an icon plus a faint card
 * tint (danger for emergency, accent otherwise); unread is a bold title plus a teal dot.
 * Nothing relies on colour alone.
 */
export const NoticeRow = memo(function NoticeRow({ notice, onPress }: NoticeRowProps) {
  const isRead = useIsRead(notice.id);
  const isHigh = notice.priority === 'high';
  const isEmergency = notice.category === 'emergency';
  const hasPreview = notice.body.trim() !== '';

  let cardTint = 'bg-surface';
  if (isHigh) cardTint = isEmergency ? 'bg-danger-wash' : 'bg-accent-wash';

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={noticeRowLabel(notice, isRead)}
      onPress={() => onPress(notice.id)}
      style={shadows.card}
      className={`mx-gutter mb-card-gap min-h-touch gap-1 rounded-card p-card-pad ${cardTint}`}
    >
      <View className="flex-row items-center justify-between gap-2">
        <AppText variant="caption">{categoryLabel(notice.category)}</AppText>
        {isRead ? null : <View className="h-2.5 w-2.5 rounded-full bg-primary" />}
      </View>
      <AppText
        numberOfLines={2}
        className={[
          isRead || notice.isExpired ? 'text-muted font-normal' : 'text-text font-semibold',
        ].join(' ')}
      >
        {notice.title}
      </AppText>
      {hasPreview ? (
        <AppText variant="meta" numberOfLines={2}>
          {notice.body}
        </AppText>
      ) : null}
      <AppText variant="caption">
        {`${notice.department} · ${formatNoticeDate(notice.publishedAt)}`}
      </AppText>
      {isHigh || notice.isExpired ? (
        <View className="mt-2 flex-row flex-wrap gap-2">
          {isHigh ? (
            <Tag
              label="High priority"
              tone={isEmergency ? 'danger' : 'accent'}
              icon="alert-circle"
            />
          ) : null}
          {notice.isExpired ? <Tag label="Expired" tone="muted" /> : null}
        </View>
      ) : null}
    </PressableScale>
  );
});
