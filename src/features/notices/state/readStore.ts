import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { useUserId } from '@/features/auth/state/sessionStore';
import { asyncJSONStorage } from '@/shared/storage/asyncStorage';
import { STORAGE_KEYS } from '@/shared/storage/keys';

/** Read map: `byUser[userId][noticeId] = readAtMs`. */
type ReadMap = Record<string, Record<string, number>>;

interface ReadState {
  byUser: ReadMap;
  /** True once the persisted map has rehydrated (part of the launch gate). */
  hydrated: boolean;
  /** Mark one notice read for a user (no-op if already read). */
  markRead: (userId: string, noticeId: string) => void;
  /** Mark many read; returns only the ids that were newly marked (for Undo). */
  markManyRead: (userId: string, noticeIds: string[]) => string[];
  /** Unmark many (used by Undo). */
  unmarkMany: (userId: string, noticeIds: string[]) => void;
}

/**
 * Persisted read state, keyed per user so read status survives logout/login and is
 * isolated between users on the same device (PRD §12).
 */
export const useReadStore = create<ReadState>()(
  persist(
    (set, get) => ({
      byUser: {},
      hydrated: false,

      markRead: (userId, noticeId) => {
        const current = get().byUser[userId];
        if (current?.[noticeId] !== undefined) return; // already read
        set({
          byUser: { ...get().byUser, [userId]: { ...current, [noticeId]: Date.now() } },
        });
      },

      markManyRead: (userId, noticeIds) => {
        const current = get().byUser[userId] ?? {};
        const now = Date.now();
        const next = { ...current };
        const newlyMarked: string[] = [];
        for (const id of noticeIds) {
          if (next[id] === undefined) {
            next[id] = now;
            newlyMarked.push(id);
          }
        }
        if (newlyMarked.length === 0) return newlyMarked;
        set({ byUser: { ...get().byUser, [userId]: next } });
        return newlyMarked;
      },

      unmarkMany: (userId, noticeIds) => {
        const current = get().byUser[userId];
        if (!current) return;
        const next = { ...current };
        let changed = false;
        for (const id of noticeIds) {
          if (next[id] !== undefined) {
            delete next[id];
            changed = true;
          }
        }
        if (changed) set({ byUser: { ...get().byUser, [userId]: next } });
      },
    }),
    {
      name: STORAGE_KEYS.read,
      storage: asyncJSONStorage(),
      partialize: (state) => ({ byUser: state.byUser }),
      onRehydrateStorage: () => () => {
        useReadStore.setState({ hydrated: true });
      },
    },
  ),
);

/**
 * Per-row read selector. Each row subscribes to its own boolean, so marking one notice
 * re-renders only that row, not the whole list.
 */
export function useIsRead(noticeId: string): boolean {
  const userId = useUserId();
  return useReadStore((s) => (userId ? s.byUser[userId]?.[noticeId] !== undefined : false));
}
