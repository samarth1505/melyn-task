import '@/global.css';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { useIsRestoring } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import type { ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Easing, FadeIn, FadeOut, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Toaster } from 'sonner-native';

import { useSessionStore } from '@/features/auth/state/sessionStore';
import { useReadStore } from '@/features/notices/state/readStore';
import { startMetricsCollection } from '@/features/stats/startMetricsCollection';
import { useDevSettingsStore } from '@/shared/config/devSettingsStore';
import { initApiLogging } from '@/shared/logger/logger';
import { persistOptions } from '@/shared/query/persister';
import { queryClient } from '@/shared/query/queryClient';
import { BackButton } from '@/shared/ui/BackButton';
import { ErrorFallback } from '@/shared/ui/ErrorFallback';
import { colors, fontWeight, motion, radius } from '@/shared/theme/tokens';

/**
 * Toast styling from the tokens (CR §5.4, CR-002 §3.6): a compact charcoal row with light text,
 * a text action on the right and the system font (SF Pro / Roboto). `theme="light"` stops sonner following the OS dark theme.
 */
/** Toast enter/exit animations are switched off under OS Reduce Motion. */
const NO_TOAST_ANIMATION = { enter: 'none', exit: 'none' } as const;

/**
 * Toasts fade in and out (opacity only) instead of sonner's default slide. A translate
 * animation moves the toast visually without Android updating its accessibility bounds,
 * so TalkBack's focus outline and explore-by-touch landed ~100 pt away from the drawn
 * Undo/Retry button (F-8). Fading keeps the layout still, so the bounds match.
 */
const FADE_TOAST_ANIMATION = {
  enter: FadeIn.duration(motion.entrance).easing(Easing.bezier(...motion.easeOut)),
  exit: FadeOut.duration(motion.read),
};

/** Tall enough for a toast with a description and an action button, plus stacking. */
const TOAST_AREA_HEIGHT = 240;

const TOASTER_PROPS = {
  theme: 'light',
  // CR-FIX-1: the library's positioner has no in-flow children (toasts are absolutely
  // positioned), so it is 0 pt tall. Android leaves views outside their parent's bounds out
  // of the accessibility tree, which hid the toast and its Undo/Retry from TalkBack. Giving
  // the positioner real height (touches still pass through: `pointerEvents: 'box-none'`)
  // puts the toast back in the tree.
  positionerStyle: { height: TOAST_AREA_HEIGHT },
  // No success tick: the message says it, and the row stays short.
  icons: { success: null },
  toastOptions: {
    // One compact row (CR-002 §3.6): message on the left, the action on the right.
    style: {
      backgroundColor: colors.text,
      borderRadius: radius.card,
      borderWidth: 0,
      paddingVertical: 4,
      paddingLeft: 16,
      paddingRight: 8,
    },
    textContainerStyle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    buttonsStyle: { marginTop: 0 },
    titleStyle: {
      flex: 1,
      color: colors.onPrimary,
      fontWeight: fontWeight.semibold,
      fontSize: 16,
    },
    descriptionStyle: { color: colors.surfaceMuted, fontWeight: fontWeight.regular },
    // A text action with a 44 pt target; the drawn bounds are the touch bounds.
    actionButtonStyle: {
      backgroundColor: 'transparent',
      borderWidth: 0,
      borderRadius: radius.input,
      minHeight: 44,
      minWidth: 44,
      justifyContent: 'center',
      alignSelf: 'center',
      paddingHorizontal: 12,
      paddingVertical: 0,
    },
    actionButtonTextStyle: { color: colors.onPrimary, fontWeight: fontWeight.bold, fontSize: 15 },
  },
} as const;

// Keep the splash screen up until all persisted state has rehydrated (see RootNavigator).
void SplashScreen.preventAutoHideAsync();

/** Expo Router renders this for any uncaught render error in the tree. */
export function ErrorBoundary(props: ErrorBoundaryProps) {
  return <ErrorFallback {...props} />;
}

export default function RootLayout() {
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    initApiLogging();
    startMetricsCollection();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
          <BottomSheetModalProvider>
            <RootNavigator />
          </BottomSheetModalProvider>
          <Toaster
            {...TOASTER_PROPS}
            animation={reduceMotion ? NO_TOAST_ANIMATION : FADE_TOAST_ANIMATION}
          />
        </PersistQueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Holds the splash screen until the session, read state, dev settings and the query
 * cache have all rehydrated, then renders the auth-gated stack. This prevents an unread
 * flash or a login flash on launch (HLD §7.6).
 */
function RootNavigator() {
  const isRestoring = useIsRestoring();
  const sessionHydrated = useSessionStore((s) => s.hydrated);
  const readHydrated = useReadStore((s) => s.hydrated);
  const devHydrated = useDevSettingsStore((s) => s.hydrated);
  const signedIn = useSessionStore((s) => s.session !== null);

  const ready = !isRestoring && sessionHydrated && readHydrated && devHydrated;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <Stack
      screenOptions={{
        // Solid warm header, no blur or glass: identical on iOS and Android (CR §5.2).
        headerStyle: { backgroundColor: colors.bg },
        headerShadowVisible: false,
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: fontWeight.semibold, color: colors.text },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Protected guard={signedIn}>
        {/* The list draws its own fixed in-screen header (large title + actions). */}
        <Stack.Screen name="index" options={{ title: 'Notices', headerShown: false }} />
        <Stack.Screen
          name="notice/[id]"
          options={{ title: '', headerBackVisible: false, headerLeft: () => <BackButton /> }}
        />
        <Stack.Screen name="stats" options={{ title: 'Settings', presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}
