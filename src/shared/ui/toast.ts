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
 * Thin wrapper over sonner-native so screens depend on our API, not the library's.
 * Supports an optional action button (Undo / Retry).
 */
export const toast = {
  success: (message: string, options?: ToastOptions) =>
    sonner.success(message, { ...options, action: toAction(options?.action) }),
  error: (message: string, options?: ToastOptions) =>
    sonner.error(message, { ...options, action: toAction(options?.action) }),
  info: (message: string, options?: ToastOptions) =>
    sonner(message, { ...options, action: toAction(options?.action) }),
  dismiss: (id?: string | number) => sonner.dismiss(id),
};
