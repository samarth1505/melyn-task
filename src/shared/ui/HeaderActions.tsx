import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useSessionStore } from '@/features/auth/state/sessionStore';

import { AppText } from './AppText';

/**
 * Stack header actions: a Stats link and Log out. Log out calls `signOut` only — read
 * state and the query cache are kept (keyed per user), so signing back in restores them.
 */
export function HeaderActions() {
  const router = useRouter();
  return (
    <View className="flex-row items-center gap-1">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Stats"
        onPress={() => router.push('/stats')}
        className="min-h-touch min-w-touch items-center justify-center px-2"
      >
        <AppText className="text-base font-semibold text-primary">Stats</AppText>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Log out"
        onPress={() => useSessionStore.getState().signOut()}
        className="min-h-touch min-w-touch items-center justify-center px-2"
      >
        <AppText className="text-base font-semibold text-primary">Log out</AppText>
      </Pressable>
    </View>
  );
}
