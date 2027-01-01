import { memo, useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';

import { categoryLabel } from '@/features/notices/model/categories';
import type { Category, Notice } from '@/features/notices/model/types';
import { useIsRead } from '@/features/notices/state/readStore';
import { motion, shadows } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { FirstLoadEntrance } from '@/shared/ui/FirstLoadEntrance';
import { PressableScale } from '@/shared/ui/PressableScale';
import { PriorityBadge } from '@/shared/ui/PriorityBadge';
import { Tag } from '@/shared/ui/Tag';
import { useEasedProgress } from '@/shared/ui/useEasedProgress';
import { formatDate, formatNoticeDate } from '@/shared/utils/formatDate';

import { CategoryPill } from './CategoryPill';

export interface NoticeRowProps {
  notice: Notice;
  onPress: (id: string) => void;
  /** Stagger position for the first-load entrance; omit for no entrance animation. */
  entranceIndex?: number;
  /**
   * While true (the list is covered by another screen) the row keeps showing its old read
   * state, so the read transition plays visibly when the user comes back.
   */
  holdReadStyle?: boolean;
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
 * Card tint and border for a row. **Expired wins** (muted surface). Emergency keeps its red
 * tint. Every other **unread** notice gets the light teal-green (service) tint; once read,
 * event, service and general notices are all the plain white card with the subtle border.
 * Meaning never rests on the tint: the category pill, the unread dot and weight, the Expired
 * label and the High priority badge carry it.
 */
export function cardStateClass(state: {
  category: Category;
  isExpired: boolean;
  isUnread: boolean;
}): string {
  if (state.isExpired) return 'bg-expired border-border';
  if (state.category === 'emergency') return 'bg-emergency border-emergency-edge';
  if (state.isUnread) return 'bg-service border-service-edge';
  return 'bg-surface border-border';
}

/**
 * One list row (CR §5.1, CR-003). Subscribes to its own read flag, so marking one notice
 * re-renders one row. Top row: the category pill (icon + label), a "High priority"
 * badge on every high-priority notice, and on the right the unread dot and/or the compact
 * Expired label. Then a 2-line title (bold while unread), a 2-line summary, and the
 * source · date line, which wraps instead of truncating.
 */
export const NoticeRow = memo(function NoticeRow({
  notice,
  onPress,
  entranceIndex,
  holdReadStyle = false,
}: NoticeRowProps) {
  const isRead = useIsRead(notice.id);
  const reduceMotion = useReducedMotion();
  // `shownRead` trails `isRead` while the list is covered (detail marks the notice read),
  // then catches up when the list is visible again: the dot fades and the title eases.
  const [shownRead, setShownRead] = useState(isRead);
  const [easing, setEasing] = useState(false);
  if (!holdReadStyle && shownRead !== isRead) {
    setShownRead(isRead);
    setEasing(!reduceMotion);
  }
  useEffect(() => {
    if (!easing) return;
    const id = setTimeout(() => setEasing(false), motion.read + 50);
    return () => clearTimeout(id);
  }, [easing]);

  const readProgress = useEasedProgress(shownRead, motion.read);
  const dotStyle = useAnimatedStyle(() => ({ opacity: 1 - readProgress.get() }));
  const boldStyle = useAnimatedStyle(() => ({ opacity: 1 - readProgress.get() }));
  const regularStyle = useAnimatedStyle(() => ({ opacity: readProgress.get() }));

  const isHigh = notice.priority === 'high';
  const hasPreview = notice.body.trim() !== '';
  const cardClass = cardStateClass({
    category: notice.category,
    isExpired: notice.isExpired,
    isUnread: !shownRead,
  });
  // The unread dot is grey on expired notices, red on emergency notices, teal otherwise.
  const dotColor = notice.isExpired
    ? 'bg-expired-text'
    : notice.category === 'emergency'
      ? 'bg-danger'
      : 'bg-primary';
  // Secondary text is `muted`; on the expired surface it is `expiredText` (no teal there).
  const metaText = notice.isExpired ? 'text-expired-text' : 'text-muted';

  const title = (
    <AppText
      numberOfLines={2}
      className={shownRead ? 'text-text font-normal' : 'text-text font-bold'}
    >
      {notice.title}
    </AppText>
  );

  return (
    <FirstLoadEntrance index={entranceIndex}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={noticeRowLabel(notice, isRead)}
        onPress={() => onPress(notice.id)}
        style={shadows.card}
        className={`mx-gutter mb-card-gap min-h-touch gap-2 rounded-card border p-card-pad ${cardClass}`}
      >
        <View className="flex-row items-start justify-between gap-2">
          <View className="flex-1 flex-row flex-wrap items-center gap-2">
            <CategoryPill category={notice.category} expired={notice.isExpired} />
            {isHigh ? (
              <PriorityBadge category={notice.category} expired={notice.isExpired} />
            ) : null}
          </View>
          <View className="flex-row items-center gap-2 pt-1">
            {!shownRead || easing ? (
              <Animated.View
                testID="unread-dot"
                accessibilityLabel="Unread"
                style={dotStyle}
                className={`h-2.5 w-2.5 rounded-full ${dotColor}`}
              />
            ) : null}
            {notice.isExpired ? <Tag label="Expired" tone="expired" icon="time-outline" /> : null}
          </View>
        </View>
        {easing ? (
          // Cross-fade bold -> regular over the read transition. Only mounted while easing,
          // so a settled row has a single title.
          <View>
            <Animated.View style={boldStyle}>
              <AppText numberOfLines={2} className="text-text font-bold">
                {notice.title}
              </AppText>
            </Animated.View>
            <Animated.View style={regularStyle} className="absolute inset-x-0 top-0">
              <AppText numberOfLines={2} className="text-text font-normal">
                {notice.title}
              </AppText>
            </Animated.View>
          </View>
        ) : (
          title
        )}
        {hasPreview ? (
          <AppText variant="meta" numberOfLines={2} className="text-text">
            {notice.body}
          </AppText>
        ) : null}
        <AppText variant="meta" className={metaText}>
          {`${notice.department} · ${formatNoticeDate(notice.publishedAt)}`}
        </AppText>
      </PressableScale>
    </FirstLoadEntrance>
  );
});
