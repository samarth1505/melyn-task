import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { logger } from '@/shared/logger/logger';
import { secureJSONStorage } from '@/shared/storage/secureStorage';
import { STORAGE_KEYS } from '@/shared/storage/keys';

/**
 * Persisted session. Deliberately holds no PII beyond the last 4 digits — the full
 * phone number never leaves Login screen memory (HLD §12).
 */
export interface Session {
  /** Salted SHA-256 of the E.164 phone — a stable, phone-free per-device key. */
  userId: string;
  /** Last 4 digits of the phone, for a "signed in as …" hint only. */
  phoneLast4: string;
  /** ISO timestamp the session was created. */
  signedInAt: string;
}

interface SessionState {
  session: Session | null;
  /** True once SecureStore has rehydrated (part of the launch gate). */
  hydrated: boolean;
  signIn: (session: Session) => void;
  signOut: () => void;
}

/**
 * Session store, persisted to SecureStore. Logout clears only this store; read state
 * and the query cache stay (keyed per user), so signing back in restores them.
 */
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      session: null,
      hydrated: false,
      signIn: (session) => {
        logger.info('auth.signIn'); // never log the phone
        set({ session });
      },
      signOut: () => {
        logger.info('auth.signOut');
        set({ session: null });
      },
    }),
    {
      name: STORAGE_KEYS.session,
      storage: secureJSONStorage(),
      partialize: (state) => ({ session: state.session }),
      onRehydrateStorage: () => () => {
        useSessionStore.setState({ hydrated: true });
      },
    },
  ),
);

/** Is a user currently signed in? (non-reactive) */
export function isSignedIn(): boolean {
  return useSessionStore.getState().session !== null;
}

/** Reactive current userId, or `null` when signed out. */
export const useUserId = (): string | null => useSessionStore((s) => s.session?.userId ?? null);
