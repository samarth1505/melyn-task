import type { Ref } from 'react';
import { View } from 'react-native';

import { AppText } from '@/shared/ui/AppText';
import { HeaderActions } from '@/shared/ui/HeaderActions';

import { UnreadBadge } from './UnreadBadge';

export interface ListHeaderProps {
  /** Total unread across all categories (not the selected chip). */
  totalUnread: number;
  onMoreActions: () => void;
  moreButtonRef?: Ref<View>;
}

/**
 * Fixed in-screen header (the stock header is hidden on this screen): the large title with
 * the unread badge just to its right, and the More actions / Settings icon buttons.
 */
export function ListHeader({ totalUnread, onMoreActions, moreButtonRef }: ListHeaderProps) {
  return (
    <View className="flex-row items-center justify-between px-gutter pb-2 pt-2">
      <View className="shrink flex-row items-center gap-2">
        <AppText variant="title" accessibilityRole="header" className="shrink">
          Notices
        </AppText>
        <UnreadBadge count={totalUnread} />
      </View>
      <HeaderActions onMoreActions={onMoreActions} moreButtonRef={moreButtonRef} />
    </View>
  );
}
