import { QueryClient } from '@tanstack/react-query';

/** Persisted-cache lifetime. Also used as `gcTime` so persisted queries aren't GC'd. */
export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * App-wide query client (HLD §7.1).
 *
 * - `networkMode: 'always'` — the mock never touches the network, so queries must not
 *   pause as "offline"; offline is signalled by request failure (PRD F4).
 * - `retry: false` — every failure lands in a visible state with an explicit Retry, and
 *   the injected 1-in-5 failures stay observable.
 * - `staleTime: 30s` — no refetch when navigating back from detail.
 * - `gcTime: 7 days` — matches the persister `maxAge` so persisted queries survive.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'always',
      retry: false,
      staleTime: 30_000,
      gcTime: SEVEN_DAYS_MS,
    },
  },
});
