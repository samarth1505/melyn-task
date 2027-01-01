import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { useSessionStore } from '@/features/auth/state/sessionStore';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

/**
 * Compact header actions: a Stats link and Log out, as quiet teal text with 44pt targets.
 * Log out calls `signOut` only — read state and the query cache are kept (keyed per
 * user), so signing back in restores them.
 */
export function HeaderActions() {
  const router = useRouter();
  return (
    <View className="flex-row items-center">
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Stats"
        onPress={() => router.push('/stats')}
        className="min-h-touch min-w-touch items-center justify-center rounded-input px-2 active:bg-primary-soft"
      >
        <AppText variant="meta" className="text-primary font-semibold">
          Stats
        </AppText>
      </PressableScale>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Log out"
        onPress={() => useSessionStore.getState().signOut()}
        className="min-h-touch min-w-touch items-center justify-center rounded-input px-2 active:bg-primary-soft"
      >
        <AppText variant="meta" className="text-primary font-semibold">
          Log out
        </AppText>
      </PressableScale>
    </View>
  );
}
