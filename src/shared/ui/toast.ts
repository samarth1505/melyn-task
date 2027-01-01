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

function toAction(action?: ToastAction) {
  return action ? { label: action.label, onClick: action.onPress } : undefined;
}

/**
 * Speak the toast text (F-7). sonner-native's toast is drawn but screen readers don't announce
 * it on their own: on Android/TalkBack (Pixel_10, Expo Go 58) the toast was silent and absent
 * from the accessibility tree. The action button is only mentioned, not focusable (see PR).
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
    return sonner.success(message, { ...options, action: toAction(options?.action) });
  },
  error: (message: string, options?: ToastOptions) => {
    announce(message, options);
    return sonner.error(message, { ...options, action: toAction(options?.action) });
  },
  info: (message: string, options?: ToastOptions) => {
    announce(message, options);
    return sonner(message, { ...options, action: toAction(options?.action) });
  },
  dismiss: (id?: string | number) => sonner.dismiss(id),
};
