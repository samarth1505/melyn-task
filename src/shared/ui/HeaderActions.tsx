import { useRouter } from 'expo-router';
import type { Ref } from 'react';
import { View } from 'react-native';

import { HeaderButton } from './HeaderButton';

export interface HeaderActionsProps {
  /** Opens the "More actions" sheet. */
  onMoreActions: () => void;
  /** The three-dot button, so focus can return to it when the sheet closes. */
  moreButtonRef?: Ref<View>;
}

/**
 * Notices header actions (CR-002 §3.1): "More actions" (three dots) then "Settings"
 * (gear), as icon buttons with 44 pt targets. Settings opens the Stats screen (titled
 * "Settings"); Log out lives at the end of that page.
 */
export function HeaderActions({ onMoreActions, moreButtonRef }: HeaderActionsProps) {
  const router = useRouter();
  return (
    <View className="-mr-2 flex-row items-center">
      <HeaderButton
        ref={moreButtonRef}
        icon="ellipsis-horizontal"
        label="More actions"
        onPress={onMoreActions}
      />
      <HeaderButton
        icon="settings-outline"
        label="Settings"
        onPress={() => router.push('/stats')}
      />
    </View>
  );
}
