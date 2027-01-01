import { memo, useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';

import { categoryLabel } from '@/features/notices/model/categories';
import type { Notice } from '@/features/notices/model/types';
import { useIsRead } from '@/features/notices/state/readStore';
import { motion, shadows } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { FirstLoadEntrance } from '@/shared/ui/FirstLoadEntrance';
import { PressableScale } from '@/shared/ui/PressableScale';
import { Tag } from '@/shared/ui/Tag';
import { useEasedProgress } from '@/shared/ui/useEasedProgress';
import { formatDate, formatNoticeDate } from '@/shared/utils/formatDate';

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
 * One list row (CR §5.1). Subscribes to its own read flag, so marking one notice re-renders
 * one row. One marker set per row: high priority is a tag with an icon plus a faint card
 * tint (danger for emergency, accent otherwise); unread is a bold title plus a teal dot.
 * Nothing relies on colour alone.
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
  const isEmergency = notice.category === 'emergency';
  const hasPreview = notice.body.trim() !== '';

  let cardTint = 'bg-surface';
  if (isHigh) cardTint = isEmergency ? 'bg-danger-wash' : 'bg-accent-wash';

  const titleRegular = shownRead || notice.isExpired;
  const title = (
    <AppText
      numberOfLines={2}
      className={titleRegular ? 'text-muted font-normal' : 'text-text font-semibold'}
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
        className={`mx-gutter mb-card-gap min-h-touch gap-1 rounded-card p-card-pad ${cardTint}`}
      >
        <View className="flex-row items-center justify-between gap-2">
          <AppText variant="caption">{categoryLabel(notice.category)}</AppText>
          {!shownRead || easing ? (
            <Animated.View
              testID="unread-dot"
              style={dotStyle}
              className="h-2.5 w-2.5 rounded-full bg-primary"
            />
          ) : null}
        </View>
        {easing && !notice.isExpired ? (
          // Cross-fade bold -> regular over the read transition. Only mounted while easing,
          // so a settled row has a single title.
          <View>
            <Animated.View style={boldStyle}>
              <AppText numberOfLines={2} className="text-text font-semibold">
                {notice.title}
              </AppText>
            </Animated.View>
            <Animated.View style={regularStyle} className="absolute inset-x-0 top-0">
              <AppText numberOfLines={2} className="text-muted font-normal">
                {notice.title}
              </AppText>
            </Animated.View>
          </View>
        ) : (
          title
        )}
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
    </FirstLoadEntrance>
  );
});
