import { View } from 'react-native';

import { useSessionStore } from '@/features/auth/state/sessionStore';
import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';

/** Fixed dev session used by the placeholder login (and by T2/T4 working behind the gate). */
const DEV_SESSION = {
  userId: 'dev-user-0001',
  phoneLast4: '0123',
};

/**
 * Placeholder login. T3 replaces this with the real phone + OTP flow.
 *
 * "Continue (dev)" signs in a fixed dev session so the parallel tasks can work past the
 * auth gate before T3 lands.
 */
export function LoginScreen() {
  const signIn = useSessionStore((s) => s.signIn);
  return (
    <Screen>
      <View className="flex-1 items-center justify-center gap-6">
        <View className="items-center gap-2">
          <AppText variant="title">Melyn Community Notices</AppText>
          <AppText variant="meta" className="text-center">
            Placeholder login (T3 adds phone + OTP).
          </AppText>
        </View>
        <Button
          title="Continue (dev)"
          onPress={() => signIn({ ...DEV_SESSION, signedInAt: new Date().toISOString() })}
          className="w-64"
        />
      </View>
    </Screen>
  );
}
