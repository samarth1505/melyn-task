/** Per-feed request outcomes, as epoch ms. `0` means "never". */
export interface FeedHealth {
  lastSuccessAt: number;
  lastFailureAt: number;
}

export const EMPTY_FEED_HEALTH: FeedHealth = { lastSuccessAt: 0, lastFailureAt: 0 };

/**
 * The stale rule (PRD F4, HLD §7.4): `isStale = hasData && lastFailureAt > lastSuccessAt`.
 *
 * `dataUpdatedAt` is the cache's own last-success time. It counts as a success too, so a
 * persisted feed restored on launch (no success recorded this session) still goes stale
 * when its first refetch fails.
 */
export function isFeedStale(hasData: boolean, health: FeedHealth, dataUpdatedAt: number): boolean {
  if (!hasData) return false;
  return health.lastFailureAt > Math.max(health.lastSuccessAt, dataUpdatedAt);
}
