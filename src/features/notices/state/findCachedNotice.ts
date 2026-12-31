import type { InfiniteData, QueryClient } from '@tanstack/react-query';

import type { Notice, NoticePage } from '@/features/notices/model/types';

/**
 * Find a cached notice by id across all of a user's feed caches (any category filter).
 *
 * Used as `initialData` for the detail query: opening a notice from the list shows it
 * instantly with no request. A cold deep link finds nothing here and falls back to
 * `getNotice`.
 *
 * Takes the `queryClient` explicitly so it can be called from a `useQuery` config.
 */
export function findCachedNotice(
  queryClient: QueryClient,
  userId: string,
  id: string,
): Notice | undefined {
  const entries = queryClient.getQueriesData<InfiniteData<NoticePage>>({
    queryKey: ['notices', userId],
  });
  for (const [, data] of entries) {
    // Defensive: only infinite-query caches have `pages`. A cache under this key with
    // another shape (e.g. a non-paginated query) must be skipped, not crash the scan.
    if (!data || !Array.isArray(data.pages)) continue;
    for (const page of data.pages) {
      const hit = page.items.find((n) => n.id === id);
      if (hit) return hit;
    }
  }
  return undefined;
}
