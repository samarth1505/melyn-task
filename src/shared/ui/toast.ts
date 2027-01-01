import { AccessibilityInfo } from 'react-native';
import { toast as sonner } from 'sonner-native';

export interface ToastAction {
  label: string;
  onPress: () => void;
}

interface ToastOptions {
  description?: string;
  action?: ToastAction;
  duration?: number;
}

/** How long an action toast (Undo / Retry) stays up while a screen reader is on (CR-FIX-1). */
export const SCREEN_READER_ACTION_DURATION_MS = 10_000;

// Kept in sync with the OS screen-reader setting for the life of the app.
let screenReaderOn = false;
try {
  void AccessibilityInfo.isScreenReaderEnabled().then((on) => {
    screenReaderOn = on;
  });
  AccessibilityInfo.addEventListener('screenReaderChanged', (on) => {
    screenReaderOn = on;
  });
} catch {
  // No accessibility module (non-native test env): keep the default duration.
}

function toAction(action?: ToastAction) {
  return action ? { label: action.label, onClick: action.onPress } : undefined;
}

/**
 * Screen-reader users need time to find and activate the action, so an action toast stays
 * up ~10 s (instead of the library default) while a screen reader is on. An explicit
 * `duration` always wins.
 */
function withDuration(options?: ToastOptions) {
  if (options?.duration != null) return options.duration;
  return options?.action && screenReaderOn ? SCREEN_READER_ACTION_DURATION_MS : undefined;
}

/**
 * Speak the toast text (F-7). sonner-native's toast is drawn but screen readers don't announce
 * it on their own: on Android/TalkBack (Pixel_10, Expo Go 58) the toast was silent and absent
 * from the accessibility tree. The action button is now focusable too: the root cause was the
 * library's zero-height positioner (children are absolutely positioned outside its bounds,
 * which Android excludes from the accessibility tree), fixed with `positionerStyle` on the
 * `<Toaster/>` in `app/_layout.tsx`. See CR-FIX-1 in the PR.
 */
function announce(message: string, options?: ToastOptions) {
  const hint = options?.action ? `. ${options.action.label} available` : '';
  AccessibilityInfo.announceForAccessibility(`${message}${hint}`);
}

/**
 * Thin wrapper over sonner-native so screens depend on our API, not the library's.
 * Supports an optional action button (Undo / Retry).
 */
export const toast = {
  success: (message: string, options?: ToastOptions) => {
    announce(message, options);
    return sonner.success(message, {
      ...options,
      duration: withDuration(options),
      action: toAction(options?.action),
    });
  },
  error: (message: string, options?: ToastOptions) => {
    announce(message, options);
    return sonner.error(message, {
      ...options,
      duration: withDuration(options),
      action: toAction(options?.action),
    });
  },
  info: (message: string, options?: ToastOptions) => {
    announce(message, options);
    return sonner(message, {
      ...options,
      duration: withDuration(options),
      action: toAction(options?.action),
    });
  },
  dismiss: (id?: string | number) => sonner.dismiss(id),
};
