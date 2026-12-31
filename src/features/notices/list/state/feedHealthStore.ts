import { create } from 'zustand';

import { EMPTY_FEED_HEALTH, type FeedHealth } from '../lib/staleRule';

interface FeedHealthState {
  /** Keyed by `feedHealthKey(userId, category)`. In memory only: resets on app restart. */
  byFeed: Record<string, FeedHealth>;
  recordSuccess: (feed: string, at?: number) => void;
  recordFailure: (feed: string, at?: number) => void;
}

/**
 * Tracks the last success / failure per feed for the stale rule. React Query can't tell
 * a load-more failure from a page-1 failure, and refresh bypasses it entirely, so the
 * feed hook reports outcomes here.
 */
export const useFeedHealthStore = create<FeedHealthState>()((set, get) => ({
  byFeed: {},
  recordSuccess: (feed, at = Date.now()) => {
    const current = get().byFeed[feed] ?? EMPTY_FEED_HEALTH;
    set({ byFeed: { ...get().byFeed, [feed]: { ...current, lastSuccessAt: at } } });
  },
  recordFailure: (feed, at = Date.now()) => {
    const current = get().byFeed[feed] ?? EMPTY_FEED_HEALTH;
    set({ byFeed: { ...get().byFeed, [feed]: { ...current, lastFailureAt: at } } });
  },
}));

export const feedHealthKey = (userId: string, category: string) => `${userId}:${category}`;
