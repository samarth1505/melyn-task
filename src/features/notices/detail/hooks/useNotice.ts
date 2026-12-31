import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { noticesApi } from '@/features/notices/api';
import { findCachedNotice } from '@/features/notices/state/findCachedNotice';
import { noticeKeys } from '@/features/notices/state/queryKeys';

/**
 * Most recent `dataUpdatedAt` across the user's feed caches, used as
 * `initialDataUpdatedAt` for the seeded detail query.
 *
 * Seeding with the feed's real fetch time (rather than `Date.now`) means: opening a
 * fresh notice from the list shows it with no request, while opening one from a list
 * older than `staleTime` triggers a background refetch — and if that refetch fails, the
 * screen keeps showing the cached copy instead of flashing an error.
 */
function feedUpdatedAt(queryClient: QueryClient, userId: string): number | undefined {
  const states = queryClient
    .getQueryCache()
    .findAll({ queryKey: ['notices', userId] })
    .map((q) => q.state.dataUpdatedAt)
    .filter((t) => t > 0);
  return states.length ? Math.max(...states) : undefined;
}

/**
 * Notice-by-id query (HLD §7.5). Seeds `initialData` from the list cache so opening from
 * the list is instant and request-free; a cold deep link finds nothing cached and fetches
 * by id, exposing real loading / NotFound / NetworkError states.
 */
export function useNotice(userId: string, id: string) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: noticeKeys.byId(userId, id),
    queryFn: () => noticesApi.getNotice(id),
    initialData: () => findCachedNotice(queryClient, userId, id),
    initialDataUpdatedAt: () => feedUpdatedAt(queryClient, userId),
  });
}
