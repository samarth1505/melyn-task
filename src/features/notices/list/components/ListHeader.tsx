import type { Ref } from 'react';
import { View } from 'react-native';

import { AppText } from '@/shared/ui/AppText';
import { HeaderActions } from '@/shared/ui/HeaderActions';

import { UnreadBadge } from './UnreadBadge';

/** The title scales with the OS text size up to here, so it never splits mid-word. */
const TITLE_MAX_FONT_SCALE = 1.6;

export interface ListHeaderProps {
  /** Unread in the selected category (the total while "All" is selected). */
  unreadCount: number;
  onMoreActions: () => void;
  moreButtonRef?: Ref<View>;
}

/**
 * Fixed in-screen header (the stock header is hidden on this screen): the large title with
 * the unread badge just to its right, and the More actions / Settings icon buttons.
 */
export function ListHeader({ unreadCount, onMoreActions, moreButtonRef }: ListHeaderProps) {
  return (
    <View className="flex-row items-center justify-between px-gutter pb-2 pt-2">
      <View className="shrink flex-row items-center gap-2">
        <AppText
          variant="title"
          accessibilityRole="header"
          maxFontSizeMultiplier={TITLE_MAX_FONT_SCALE}
          className="shrink"
        >
          Notices
        </AppText>
        <UnreadBadge count={unreadCount} />
      </View>
      <HeaderActions onMoreActions={onMoreActions} moreButtonRef={moreButtonRef} />
    </View>
  );
}
