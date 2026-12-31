import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';

import { isPersistableNoticeKey } from '@/features/notices/state/queryKeys';
import { AsyncStorage } from '@/shared/storage/asyncStorage';
import { QUERY_CACHE_BUSTER, STORAGE_KEYS } from '@/shared/storage/keys';

import { SEVEN_DAYS_MS } from './queryClient';

/** AsyncStorage-backed persister for the TanStack cache. */
export const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: STORAGE_KEYS.query,
});

/**
 * Options for `PersistQueryClientProvider`. Only successful notices-domain queries are
 * dehydrated; the `buster` invalidates the whole persisted cache when the shape changes.
 */
export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister,
  maxAge: SEVEN_DAYS_MS,
  buster: QUERY_CACHE_BUSTER,
  dehydrateOptions: {
    shouldDehydrateQuery: (query) =>
      query.state.status === 'success' && isPersistableNoticeKey(query.queryKey),
  },
};
